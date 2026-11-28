use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use uuid::Uuid;

use crate::errors::AppError;
use crate::models::agreements::{
    AgreementDetailDto, AgreementDto, CreateAgreementRequest, MilestoneDto, MilestoneInput,
    ParticipantDto, ParticipantRole, RequestChangesRequest, ReviseAgreementRequest,
};
use crate::repositories;
use crate::state::AppState;

const MAX_TITLE_LEN: usize = 200;
const MAX_MILESTONES: usize = 50;
const MAX_TOKEN_DECIMALS: i16 = 18;

fn pool(state: &AppState) -> Result<&sqlx::PgPool, AppError> {
    state
        .db
        .as_ref()
        .ok_or_else(|| AppError::Internal(anyhow::anyhow!("database not configured")))
}

fn role_str(role: ParticipantRole) -> &'static str {
    match role {
        ParticipantRole::Buyer => "buyer",
        ParticipantRole::Seller => "seller",
    }
}

fn parse_role(s: &str) -> Result<ParticipantRole, AppError> {
    match s {
        "buyer" => Ok(ParticipantRole::Buyer),
        "seller" => Ok(ParticipantRole::Seller),
        _ => Err(AppError::Internal(anyhow::anyhow!(
            "unknown participant role in database"
        ))),
    }
}

fn validate_mint(mint: &str) -> Result<(), AppError> {
    let bytes = bs58::decode(mint.trim())
        .into_vec()
        .map_err(|_| AppError::Validation("invalid token mint encoding".into()))?;
    if bytes.len() != 32 {
        return Err(AppError::Validation(
            "token mint must be a 32-byte Solana address".into(),
        ));
    }
    Ok(())
}

fn validate_core(
    title: &str,
    amount_base_units: i64,
    token_decimals: i16,
    token_mint: &str,
    milestones: &[MilestoneInput],
) -> Result<(), AppError> {
    let title = title.trim();
    if title.is_empty() || title.len() > MAX_TITLE_LEN {
        return Err(AppError::Validation(format!(
            "title must be 1-{MAX_TITLE_LEN} characters"
        )));
    }
    if amount_base_units <= 0 {
        return Err(AppError::Validation(
            "amount_base_units must be positive".into(),
        ));
    }
    if !(0..=MAX_TOKEN_DECIMALS).contains(&token_decimals) {
        return Err(AppError::Validation(format!(
            "token_decimals must be 0-{MAX_TOKEN_DECIMALS}"
        )));
    }
    validate_mint(token_mint)?;

    if milestones.is_empty() || milestones.len() > MAX_MILESTONES {
        return Err(AppError::Validation(format!(
            "milestones must contain 1-{MAX_MILESTONES} entries"
        )));
    }
    let mut sum: i128 = 0;
    for (i, m) in milestones.iter().enumerate() {
        if m.title.trim().is_empty() {
            return Err(AppError::Validation(format!(
                "milestone {} title is required",
                i + 1
            )));
        }
        if m.amount_base_units <= 0 {
            return Err(AppError::Validation(format!(
                "milestone {} amount must be positive",
                i + 1
            )));
        }
        sum += m.amount_base_units as i128;
    }
    if sum != amount_base_units as i128 {
        return Err(AppError::Validation(format!(
            "milestone amounts ({sum}) must equal agreement amount ({amount_base_units})"
        )));
    }
    Ok(())
}

fn validate_request(req: &CreateAgreementRequest) -> Result<(), AppError> {
    validate_core(
        &req.title,
        req.amount_base_units,
        req.token_decimals,
        &req.token_mint,
        &req.milestones,
    )?;
    bs58::decode(req.counterparty_wallet.trim())
        .into_vec()
        .map_err(|_| AppError::Validation("invalid counterparty wallet".into()))?;
    Ok(())
}

fn terms_document(
    req: &CreateAgreementRequest,
    network: &str,
    creator_wallet: &str,
    counterparty_wallet: &str,
) -> Value {
    let milestones: Vec<Value> = req
        .milestones
        .iter()
        .enumerate()
        .map(|(i, m)| {
            json!({
                "position": i + 1,
                "title": m.title.trim(),
                "description": m.description,
                "amount_base_units": m.amount_base_units,
                "deadline": m.deadline,
            })
        })
        .collect();

    let (buyer, seller) = match req.my_role {
        ParticipantRole::Buyer => (creator_wallet, counterparty_wallet),
        ParticipantRole::Seller => (counterparty_wallet, creator_wallet),
    };

    json!({
        "title": req.title.trim(),
        "description": req.description,
        "network": network,
        "token_mint": req.token_mint.trim(),
        "token_decimals": req.token_decimals,
        "amount_base_units": req.amount_base_units,
        "roles": { "buyer": buyer, "seller": seller },
        "milestones": milestones,
    })
}

fn terms_hash(terms: &Value) -> String {
    // serde_json::Map is key-sorted by default => deterministic encoding.
    let canonical = serde_json::to_string(terms).unwrap_or_default();
    Sha256::digest(canonical.as_bytes())
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect()
}

fn to_dto(row: &repositories::agreements::ListRow) -> Result<AgreementDto, AppError> {
    Ok(AgreementDto {
        id: row.id,
        creator_id: row.creator_id,
        title: row.title.clone(),
        description: row.description.clone(),
        status: row.status.clone(),
        network: row.network.clone(),
        token_mint: row.token_mint.clone(),
        token_decimals: row.token_decimals,
        amount_base_units: row.amount_base_units,
        terms_version: row.terms_version,
        change_request_note: row.change_request_note.clone(),
        my_role: parse_role(&row.my_role)?,
        created_at: row.created_at,
        updated_at: row.updated_at,
    })
}

/// POST /agreements — create a pending_acceptance agreement with the
/// caller as an accepted participant and the counterparty invited.
pub async fn create_agreement(
    state: &AppState,
    user_id: Uuid,
    req: &CreateAgreementRequest,
) -> Result<AgreementDetailDto, AppError> {
    validate_request(req)?;
    let pool = pool(state)?;
    let network = req
        .network
        .clone()
        .unwrap_or_else(|| state.config.solana_network.clone());

    // Resolve counterparty in service context (before user tx): reuse an
    // existing wallet link or provision a stub profile the invitee will
    // own once they complete wallet auth.
    let counterparty = req.counterparty_wallet.trim().to_string();
    let counterparty_id =
        match repositories::auth::find_wallet_user(pool, &counterparty, &network).await? {
            Some(id) => id,
            None => repositories::auth::provision_invitee(pool, &counterparty, &network).await?,
        };
    if counterparty_id == user_id {
        return Err(AppError::Validation(
            "counterparty cannot be yourself".into(),
        ));
    }

    // Creator's wallet for the terms document (first linked wallet).
    let creator_wallet = repositories::auth::list_wallets(pool, user_id)
        .await?
        .into_iter()
        .next()
        .map(|w| w.address)
        .unwrap_or_default();
    if creator_wallet.is_empty() {
        return Err(AppError::Internal(anyhow::anyhow!(
            "authenticated user has no wallet"
        )));
    }

    let terms = terms_document(req, &network, &creator_wallet, &counterparty);
    let hash = terms_hash(&terms);

    let mut tx = repositories::begin_user_tx(pool, user_id).await?;

    let agreement_id = repositories::agreements::insert_agreement(
        &mut tx,
        user_id,
        req.title.trim(),
        req.description.as_deref(),
        &network,
        req.token_mint.trim(),
        req.token_decimals,
        req.amount_base_units,
    )
    .await?;

    repositories::agreements::insert_version(&mut tx, agreement_id, 1, &terms, &hash, user_id)
        .await?;

    // Creator auto-accepts; counterparty is invited.
    repositories::agreements::insert_participant(
        &mut tx,
        agreement_id,
        user_id,
        role_str(req.my_role),
        "accepted",
        true,
    )
    .await?;
    repositories::agreements::insert_participant(
        &mut tx,
        agreement_id,
        counterparty_id,
        role_str(req.my_role.opposite()),
        "invited",
        false,
    )
    .await?;

    for (i, m) in req.milestones.iter().enumerate() {
        repositories::agreements::insert_milestone(
            &mut tx,
            agreement_id,
            (i + 1) as i32,
            m.title.trim(),
            m.description.as_deref(),
            m.amount_base_units,
            m.deadline,
        )
        .await?;
    }

    let detail = load_detail(&mut tx, pool, user_id, agreement_id).await?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit agreement creation");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(detail)
}

/// GET /agreements — agreements where the caller is a participant.
pub async fn list_agreements(
    state: &AppState,
    user_id: Uuid,
) -> Result<Vec<AgreementDto>, AppError> {
    let pool = pool(state)?;
    let mut tx = repositories::begin_user_tx(pool, user_id).await?;
    let rows = repositories::agreements::list_agreements(&mut tx, user_id).await?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    rows.iter().map(to_dto).collect()
}

/// GET /agreements/{id} — full detail for a participant.
pub async fn get_agreement(
    state: &AppState,
    user_id: Uuid,
    agreement_id: Uuid,
) -> Result<AgreementDetailDto, AppError> {
    let pool = pool(state)?;
    let mut tx = repositories::begin_user_tx(pool, user_id).await?;
    let detail = load_detail(&mut tx, pool, user_id, agreement_id).await?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(detail)
}

async fn load_detail(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    pool: &sqlx::PgPool,
    user_id: Uuid,
    agreement_id: Uuid,
) -> Result<AgreementDetailDto, AppError> {
    let conn = &mut **tx;
    let row = repositories::agreements::get_agreement(conn, agreement_id)
        .await?
        .ok_or(AppError::NotFound)?;

    let participants = repositories::agreements::list_participants(conn, agreement_id).await?;
    let milestones = repositories::agreements::list_milestones(conn, agreement_id).await?;
    let (terms, hash) = repositories::agreements::get_latest_version(conn, agreement_id)
        .await?
        .unwrap_or((Value::Null, String::new()));

    let my_participation =
        repositories::agreements::get_my_participation(conn, agreement_id, user_id).await?;
    let my_role = my_participation
        .as_ref()
        .map(|p| parse_role(&p.role))
        .transpose()?
        .unwrap_or(ParticipantRole::Buyer);

    // Wallet addresses are fetched in service context (pool, GUC unset) —
    // wallets RLS hides other users' rows inside the user tx.
    let ids: Vec<Uuid> = participants.iter().map(|p| p.user_id).collect();
    let wallets = repositories::auth::wallet_addresses_for_users(pool, &ids).await?;
    let wallet_of = |uid: Uuid| {
        wallets
            .iter()
            .find(|(u, _)| *u == uid)
            .map(|(_, a)| a.clone())
    };

    Ok(AgreementDetailDto {
        agreement: AgreementDto {
            id: row.id,
            creator_id: row.creator_id,
            title: row.title,
            description: row.description,
            status: row.status,
            network: row.network,
            token_mint: row.token_mint,
            token_decimals: row.token_decimals,
            amount_base_units: row.amount_base_units,
            terms_version: row.terms_version,
            change_request_note: row.change_request_note.clone(),
            my_role,
            created_at: row.created_at,
            updated_at: row.updated_at,
        },
        terms,
        terms_hash: hash,
        participants: participants
            .into_iter()
            .map(|p| ParticipantDto {
                user_id: p.user_id,
                role: parse_role(&p.role).unwrap_or(ParticipantRole::Buyer),
                invitation_status: p.invitation_status,
                is_me: p.user_id == user_id,
                wallet_address: wallet_of(p.user_id),
                accepted_at: p.accepted_at,
            })
            .collect(),
        milestones: milestones
            .into_iter()
            .map(|m| MilestoneDto {
                id: m.id,
                position: m.position,
                title: m.title,
                description: m.description,
                amount_base_units: m.amount_base_units,
                deadline: m.deadline,
                status: m.status,
            })
            .collect(),
    })
}

/// POST /agreements/{id}/accept — pending invitee accepts, agreement → active.
pub async fn accept_agreement(
    state: &AppState,
    user_id: Uuid,
    agreement_id: Uuid,
) -> Result<AgreementDetailDto, AppError> {
    let pool = pool(state)?;
    let mut tx = repositories::begin_user_tx(pool, user_id).await?;

    let agreement = repositories::agreements::get_agreement(&mut tx, agreement_id)
        .await?
        .ok_or(AppError::NotFound)?;
    // Only the invited (non-creator) party accepts.
    if agreement.creator_id == user_id {
        return Err(AppError::Forbidden);
    }
    if agreement.status != "pending_acceptance" {
        return Err(AppError::Conflict(format!(
            "agreement is {}, cannot accept",
            agreement.status
        )));
    }

    let me = repositories::agreements::get_my_participation(&mut tx, agreement_id, user_id)
        .await?
        .ok_or(AppError::NotFound)?;
    if me.invitation_status != "invited" {
        return Err(AppError::Conflict("invitation is not pending".into()));
    }

    repositories::agreements::accept_agreement(&mut tx, me.id, agreement_id).await?;
    let detail = load_detail(&mut tx, pool, user_id, agreement_id).await?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit accept");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(detail)
}

/// POST /agreements/{id}/decline — invitee declines; agreement is cancelled.
pub async fn decline_agreement(
    state: &AppState,
    user_id: Uuid,
    agreement_id: Uuid,
) -> Result<(), AppError> {
    let pool = pool(state)?;
    let mut tx = repositories::begin_user_tx(pool, user_id).await?;

    let me = repositories::agreements::get_my_participation(&mut tx, agreement_id, user_id)
        .await?
        .ok_or(AppError::NotFound)?;
    if me.invitation_status != "invited" {
        return Err(AppError::Conflict("invitation is not pending".into()));
    }

    repositories::agreements::decline_participation(&mut tx, me.id).await?;
    repositories::agreements::cancel_agreement(&mut tx, agreement_id).await?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit decline");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(())
}

/// POST /agreements/{id}/cancel — creator cancels a pending agreement.
pub async fn cancel_agreement(
    state: &AppState,
    user_id: Uuid,
    agreement_id: Uuid,
) -> Result<(), AppError> {
    let pool = pool(state)?;
    let mut tx = repositories::begin_user_tx(pool, user_id).await?;

    let agreement = repositories::agreements::get_agreement(&mut tx, agreement_id)
        .await?
        .ok_or(AppError::NotFound)?;
    if agreement.creator_id != user_id {
        return Err(AppError::Forbidden);
    }
    if agreement.status != "pending_acceptance" {
        return Err(AppError::Conflict(format!(
            "agreement is {}, cannot cancel",
            agreement.status
        )));
    }

    repositories::agreements::cancel_agreement(&mut tx, agreement_id).await?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit cancel");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(())
}

/// POST /agreements/{id}/request-changes — the pending invitee asks the
/// creator to revise the terms. Agreement → changes_requested.
pub async fn request_changes(
    state: &AppState,
    user_id: Uuid,
    agreement_id: Uuid,
    req: &RequestChangesRequest,
) -> Result<AgreementDetailDto, AppError> {
    let pool = pool(state)?;
    let mut tx = repositories::begin_user_tx(pool, user_id).await?;

    let agreement = repositories::agreements::get_agreement(&mut tx, agreement_id)
        .await?
        .ok_or(AppError::NotFound)?;
    if agreement.creator_id == user_id {
        return Err(AppError::Forbidden);
    }
    if agreement.status != "pending_acceptance" {
        return Err(AppError::Conflict(format!(
            "agreement is {}, cannot request changes",
            agreement.status
        )));
    }

    let me = repositories::agreements::get_my_participation(&mut tx, agreement_id, user_id)
        .await?
        .ok_or(AppError::NotFound)?;
    if me.invitation_status != "invited" {
        return Err(AppError::Conflict("invitation is not pending".into()));
    }

    let note = req.note.as_deref().map(str::trim).filter(|n| !n.is_empty());
    repositories::agreements::request_changes(&mut tx, agreement_id, note).await?;

    let detail = load_detail(&mut tx, pool, user_id, agreement_id).await?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit request-changes");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(detail)
}

/// POST /agreements/{id}/revise — the creator replaces the terms of a
/// changes_requested agreement; a new terms version is recorded, the
/// milestone set is replaced, and the invitation goes back out.
pub async fn revise_agreement(
    state: &AppState,
    user_id: Uuid,
    agreement_id: Uuid,
    req: &ReviseAgreementRequest,
) -> Result<AgreementDetailDto, AppError> {
    validate_core(
        &req.title,
        req.amount_base_units,
        req.token_decimals,
        &req.token_mint,
        &req.milestones,
    )?;
    let pool = pool(state)?;
    let mut tx = repositories::begin_user_tx(pool, user_id).await?;

    let agreement = repositories::agreements::get_agreement(&mut tx, agreement_id)
        .await?
        .ok_or(AppError::NotFound)?;
    if agreement.creator_id != user_id {
        return Err(AppError::Forbidden);
    }
    if agreement.status != "changes_requested" {
        return Err(AppError::Conflict(format!(
            "agreement is {}, cannot revise",
            agreement.status
        )));
    }

    // New terms version: patch the previous document so roles/network are
    // preserved exactly as originally agreed.
    let (mut terms, _hash) = repositories::agreements::get_latest_version(&mut tx, agreement_id)
        .await?
        .unwrap_or((Value::Null, String::new()));
    if let Value::Object(ref mut map) = terms {
        map.insert("title".into(), json!(req.title.trim()));
        map.insert("description".into(), json!(req.description));
        map.insert("token_mint".into(), json!(req.token_mint.trim()));
        map.insert("token_decimals".into(), json!(req.token_decimals));
        map.insert("amount_base_units".into(), json!(req.amount_base_units));
        let milestones: Vec<Value> = req
            .milestones
            .iter()
            .enumerate()
            .map(|(i, m)| {
                json!({
                    "position": i + 1,
                    "title": m.title.trim(),
                    "description": m.description,
                    "amount_base_units": m.amount_base_units,
                    "deadline": m.deadline,
                })
            })
            .collect();
        map.insert("milestones".into(), json!(milestones));
    }
    let new_version = agreement.terms_version + 1;
    let hash = terms_hash(&terms);
    repositories::agreements::insert_version(&mut tx, agreement_id, new_version, &terms, &hash, user_id)
        .await?;

    repositories::agreements::revise_agreement(
        &mut tx,
        agreement_id,
        req.title.trim(),
        req.description.as_deref(),
        req.token_mint.trim(),
        req.token_decimals,
        req.amount_base_units,
        new_version,
    )
    .await?;

    repositories::agreements::delete_milestones(&mut tx, agreement_id).await?;
    for (i, m) in req.milestones.iter().enumerate() {
        repositories::agreements::insert_milestone(
            &mut tx,
            agreement_id,
            (i + 1) as i32,
            m.title.trim(),
            m.description.as_deref(),
            m.amount_base_units,
            m.deadline,
        )
        .await?;
    }

    let detail = load_detail(&mut tx, pool, user_id, agreement_id).await?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit revise");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(detail)
}
