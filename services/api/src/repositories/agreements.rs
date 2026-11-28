//! Agreement persistence. All functions run inside a caller-managed
//! transaction/connection so the service layer controls the RLS context
//! (`app.user_id` GUC set transaction-locally for user-scoped work,
//! unset for trusted service-context provisioning).

use chrono::{DateTime, Utc};
use serde_json::Value;
use sqlx::PgConnection;
use uuid::Uuid;

use crate::errors::AppError;
use crate::models::agreements::{AgreementRow, MilestoneRow, ParticipantRow};

fn db_err(e: sqlx::Error) -> AppError {
    tracing::error!(error = %e, "database error");
    AppError::Internal(anyhow::anyhow!("database error"))
}

pub async fn insert_agreement(
    conn: &mut PgConnection,
    creator_id: Uuid,
    title: &str,
    description: Option<&str>,
    network: &str,
    token_mint: &str,
    token_decimals: i16,
    amount_base_units: i64,
) -> Result<Uuid, AppError> {
    let row: (Uuid,) = sqlx::query_as(
        "insert into agreements
           (creator_id, title, description, status, network, token_mint,
            token_decimals, amount_base_units)
         values ($1, $2, $3, 'pending_acceptance', $4, $5, $6, $7)
         returning id",
    )
    .bind(creator_id)
    .bind(title)
    .bind(description)
    .bind(network)
    .bind(token_mint)
    .bind(token_decimals)
    .bind(amount_base_units)
    .fetch_one(&mut *conn)
    .await
    .map_err(db_err)?;
    Ok(row.0)
}

pub async fn insert_version(
    conn: &mut PgConnection,
    agreement_id: Uuid,
    version: i32,
    terms: &Value,
    terms_hash: &str,
    created_by: Uuid,
) -> Result<(), AppError> {
    sqlx::query(
        "insert into agreement_versions
           (agreement_id, version, terms_json, terms_hash, created_by)
         values ($1, $2, $3, $4, $5)",
    )
    .bind(agreement_id)
    .bind(version)
    .bind(terms)
    .bind(terms_hash)
    .bind(created_by)
    .execute(&mut *conn)
    .await
    .map_err(db_err)?;
    Ok(())
}

pub async fn insert_participant(
    conn: &mut PgConnection,
    agreement_id: Uuid,
    user_id: Uuid,
    role: &str,
    invitation_status: &str,
    accepted_now: bool,
) -> Result<(), AppError> {
    sqlx::query(
        "insert into agreement_participants
           (agreement_id, user_id, role, invitation_status, accepted_at)
         values ($1, $2, $3::participant_role, $4::invitation_status,
                 case when $5 then now() else null end)",
    )
    .bind(agreement_id)
    .bind(user_id)
    .bind(role)
    .bind(invitation_status)
    .bind(accepted_now)
    .execute(&mut *conn)
    .await
    .map_err(db_err)?;
    Ok(())
}

#[allow(clippy::too_many_arguments)]
pub async fn insert_milestone(
    conn: &mut PgConnection,
    agreement_id: Uuid,
    position: i32,
    title: &str,
    description: Option<&str>,
    amount_base_units: i64,
    deadline: Option<DateTime<Utc>>,
) -> Result<Uuid, AppError> {
    let row: (Uuid,) = sqlx::query_as(
        "insert into milestones
           (agreement_id, position, title, description, amount_base_units, deadline)
         values ($1, $2, $3, $4, $5, $6)
         returning id",
    )
    .bind(agreement_id)
    .bind(position)
    .bind(title)
    .bind(description)
    .bind(amount_base_units)
    .bind(deadline)
    .fetch_one(&mut *conn)
    .await
    .map_err(db_err)?;
    Ok(row.0)
}

#[derive(Debug, sqlx::FromRow)]
pub struct ListRow {
    pub id: Uuid,
    pub creator_id: Uuid,
    pub title: String,
    pub description: Option<String>,
    pub status: String,
    pub network: String,
    pub token_mint: String,
    pub token_decimals: i16,
    pub amount_base_units: i64,
    pub terms_version: i32,
    pub change_request_note: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub my_role: String,
}

pub async fn list_agreements(
    conn: &mut PgConnection,
    user_id: Uuid,
) -> Result<Vec<ListRow>, AppError> {
    sqlx::query_as::<_, ListRow>(
        "select a.id, a.creator_id, a.title, a.description,
                a.status::text as status, a.network, a.token_mint,
                a.token_decimals, a.amount_base_units, a.terms_version,
                a.change_request_note, a.created_at, a.updated_at,
                p.role::text as my_role
         from agreements a
         join agreement_participants p on p.agreement_id = a.id
         where p.user_id = $1
         order by a.updated_at desc",
    )
    .bind(user_id)
    .fetch_all(&mut *conn)
    .await
    .map_err(db_err)
}

pub async fn get_agreement(
    conn: &mut PgConnection,
    agreement_id: Uuid,
) -> Result<Option<AgreementRow>, AppError> {
    sqlx::query_as::<_, AgreementRow>(
        "select id, creator_id, title, description,
                status::text as status, network, token_mint,
                token_decimals, amount_base_units, terms_version,
                change_request_note, created_at, updated_at
         from agreements where id = $1",
    )
    .bind(agreement_id)
    .fetch_optional(&mut *conn)
    .await
    .map_err(db_err)
}

pub async fn list_participants(
    conn: &mut PgConnection,
    agreement_id: Uuid,
) -> Result<Vec<ParticipantRow>, AppError> {
    sqlx::query_as::<_, ParticipantRow>(
        "select id, agreement_id, user_id,
                role::text as role,
                invitation_status::text as invitation_status,
                accepted_at
         from agreement_participants
         where agreement_id = $1
         order by invited_at",
    )
    .bind(agreement_id)
    .fetch_all(&mut *conn)
    .await
    .map_err(db_err)
}

pub async fn list_milestones(
    conn: &mut PgConnection,
    agreement_id: Uuid,
) -> Result<Vec<MilestoneRow>, AppError> {
    sqlx::query_as::<_, MilestoneRow>(
        "select id, agreement_id, position, title, description,
                amount_base_units, deadline, status::text as status
         from milestones
         where agreement_id = $1
         order by position",
    )
    .bind(agreement_id)
    .fetch_all(&mut *conn)
    .await
    .map_err(db_err)
}

pub async fn get_latest_version(
    conn: &mut PgConnection,
    agreement_id: Uuid,
) -> Result<Option<(Value, String)>, AppError> {
    let row: Option<(Value, String)> = sqlx::query_as(
        "select terms_json, terms_hash from agreement_versions
         where agreement_id = $1
         order by version desc limit 1",
    )
    .bind(agreement_id)
    .fetch_optional(&mut *conn)
    .await
    .map_err(db_err)?;
    Ok(row)
}

pub async fn get_my_participation(
    conn: &mut PgConnection,
    agreement_id: Uuid,
    user_id: Uuid,
) -> Result<Option<ParticipantRow>, AppError> {
    sqlx::query_as::<_, ParticipantRow>(
        "select id, agreement_id, user_id,
                role::text as role,
                invitation_status::text as invitation_status,
                accepted_at
         from agreement_participants
         where agreement_id = $1 and user_id = $2",
    )
    .bind(agreement_id)
    .bind(user_id)
    .fetch_optional(&mut *conn)
    .await
    .map_err(db_err)
}

/// Invitee accepts: marks their participant row accepted and flips the
/// agreement to active. Caller must have verified the caller is the
/// pending invitee inside the same transaction.
pub async fn accept_agreement(
    conn: &mut PgConnection,
    participant_id: Uuid,
    agreement_id: Uuid,
) -> Result<(), AppError> {
    sqlx::query(
        "update agreement_participants
         set invitation_status = 'accepted', accepted_at = now()
         where id = $1",
    )
    .bind(participant_id)
    .execute(&mut *conn)
    .await
    .map_err(db_err)?;

    sqlx::query(
        "update agreements set status = 'active', updated_at = now()
         where id = $1 and status = 'pending_acceptance'",
    )
    .bind(agreement_id)
    .execute(&mut *conn)
    .await
    .map_err(db_err)?;
    Ok(())
}

pub async fn decline_participation(
    conn: &mut PgConnection,
    participant_id: Uuid,
) -> Result<(), AppError> {
    sqlx::query(
        "update agreement_participants
         set invitation_status = 'declined'
         where id = $1",
    )
    .bind(participant_id)
    .execute(&mut *conn)
    .await
    .map_err(db_err)?;
    Ok(())
}

/// Invitee requests changes: agreement → changes_requested with their note.
pub async fn request_changes(
    conn: &mut PgConnection,
    agreement_id: Uuid,
    note: Option<&str>,
) -> Result<(), AppError> {
    sqlx::query(
        "update agreements
         set status = 'changes_requested', change_request_note = $2,
             updated_at = now()
         where id = $1",
    )
    .bind(agreement_id)
    .bind(note)
    .execute(&mut *conn)
    .await
    .map_err(db_err)?;
    Ok(())
}

/// Creator revises terms: updates agreement fields, bumps terms_version,
/// clears the change note, and returns the agreement to pending_acceptance.
#[allow(clippy::too_many_arguments)]
pub async fn revise_agreement(
    conn: &mut PgConnection,
    agreement_id: Uuid,
    title: &str,
    description: Option<&str>,
    token_mint: &str,
    token_decimals: i16,
    amount_base_units: i64,
    terms_version: i32,
) -> Result<(), AppError> {
    sqlx::query(
        "update agreements
         set title = $2, description = $3, token_mint = $4,
             token_decimals = $5, amount_base_units = $6,
             terms_version = $7, status = 'pending_acceptance',
             change_request_note = null, updated_at = now()
         where id = $1",
    )
    .bind(agreement_id)
    .bind(title)
    .bind(description)
    .bind(token_mint)
    .bind(token_decimals)
    .bind(amount_base_units)
    .bind(terms_version)
    .execute(&mut *conn)
    .await
    .map_err(db_err)?;
    Ok(())
}

pub async fn delete_milestones(
    conn: &mut PgConnection,
    agreement_id: Uuid,
) -> Result<(), AppError> {
    sqlx::query("delete from milestones where agreement_id = $1")
        .bind(agreement_id)
        .execute(&mut *conn)
        .await
        .map_err(db_err)?;
    Ok(())
}

pub async fn cancel_agreement(conn: &mut PgConnection, agreement_id: Uuid) -> Result<(), AppError> {
    sqlx::query(
        "update agreements set status = 'cancelled', updated_at = now()
         where id = $1",
    )
    .bind(agreement_id)
    .execute(&mut *conn)
    .await
    .map_err(db_err)?;
    Ok(())
}
