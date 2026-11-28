//! LiteSVM lifecycle tests for the TrustLink escrow program.
//! LiteSVM ships SPL Token + Associated Token programs by default, so the
//! full fund/release/cancel flows run without a validator.

use {
    anchor_lang::{
        prelude::Pubkey,
        solana_program::{instruction::Instruction, system_program},
        AccountDeserialize, InstructionData, ToAccountMetas,
    },
    litesvm::LiteSVM,
    solana_keypair::Keypair,
    solana_message::{Message, VersionedMessage},
    solana_signer::Signer,
    solana_transaction::versioned::VersionedTransaction,
};

const TOKEN_PROGRAM: Pubkey =
    Pubkey::from_str_const("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
const ATA_PROGRAM: Pubkey =
    Pubkey::from_str_const("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL");
const MINT_LEN: usize = 82;
const TOKEN_ACCOUNT_LEN: usize = 165;

fn ata(owner: &Pubkey, mint: &Pubkey) -> Pubkey {
    Pubkey::find_program_address(
        &[owner.as_ref(), TOKEN_PROGRAM.as_ref(), mint.as_ref()],
        &ATA_PROGRAM,
    )
    .0
}

fn send(svm: &mut LiteSVM, ixs: Vec<Instruction>, signers: &[&Keypair]) -> bool {
    let payer = signers[0].pubkey();
    let blockhash = svm.latest_blockhash();
    let msg = Message::new_with_blockhash(&ixs, Some(&payer), &blockhash);
    let tx = VersionedTransaction::try_new(VersionedMessage::Legacy(msg), signers).unwrap();
    match svm.send_transaction(tx) {
        Ok(_) => true,
        Err(e) => {
            eprintln!("tx failed: {e:?}");
            false
        }
    }
}

fn airdrop(svm: &mut LiteSVM, pk: &Pubkey, lamports: u64) {
    svm.airdrop(pk, lamports).unwrap();
}

/// Create an SPL mint (6 decimals) owned by `authority`.
fn create_mint(svm: &mut LiteSVM, payer: &Keypair, authority: &Pubkey) -> Pubkey {
    let mint_kp = Keypair::new();
    let mint = mint_kp.pubkey();
    let space = MINT_LEN as u64;
    let rent = svm.minimum_balance_for_rent_exemption(space as usize);

    let create = anchor_lang::prelude::system_instruction::create_account(
        &payer.pubkey(),
        &mint,
        rent,
        space,
        &TOKEN_PROGRAM,
    );
    // InitializeMint: tag 0, decimals u8, mint_authority Pubkey (32 bytes),
    // freeze_authority COption as a single-byte tag (0 = None).
    let mut init_data = vec![0u8, 6];
    init_data.extend_from_slice(authority.as_ref());
    init_data.push(0);
    let init_mint = Instruction {
        program_id: TOKEN_PROGRAM,
        accounts: vec![
            anchor_lang::solana_program::instruction::AccountMeta::new(mint, false),
            anchor_lang::solana_program::instruction::AccountMeta::new_readonly(
                anchor_lang::prelude::rent::id(),
                false,
            ),
        ],
        data: init_data,
    };
    assert!(send(svm, vec![create, init_mint], &[payer, &mint_kp]));
    mint
}

/// Create an ATA for `owner` and mint `amount` to it (payer = mint authority).
fn create_ata_and_mint(
    svm: &mut LiteSVM,
    payer: &Keypair,
    owner: &Pubkey,
    mint: &Pubkey,
    amount: u64,
) -> Pubkey {
    let token_acc = ata(owner, mint);
    // ATA program Create: data [1]
    let create_ata = Instruction {
        program_id: ATA_PROGRAM,
        accounts: vec![
            anchor_lang::solana_program::instruction::AccountMeta::new(payer.pubkey(), true),
            anchor_lang::solana_program::instruction::AccountMeta::new(token_acc, false),
            anchor_lang::solana_program::instruction::AccountMeta::new_readonly(*owner, false),
            anchor_lang::solana_program::instruction::AccountMeta::new_readonly(*mint, false),
            anchor_lang::solana_program::instruction::AccountMeta::new_readonly(
                system_program::ID,
                false,
            ),
            anchor_lang::solana_program::instruction::AccountMeta::new_readonly(TOKEN_PROGRAM, false),
        ],
        data: vec![1],
    };
    // MintTo: tag 7 + u64 amount
    let mut mint_data = vec![7u8];
    mint_data.extend_from_slice(&amount.to_le_bytes());
    let mint_to = Instruction {
        program_id: TOKEN_PROGRAM,
        accounts: vec![
            anchor_lang::solana_program::instruction::AccountMeta::new(*mint, false),
            anchor_lang::solana_program::instruction::AccountMeta::new(token_acc, false),
            anchor_lang::solana_program::instruction::AccountMeta::new_readonly(
                payer.pubkey(),
                true,
            ),
        ],
        data: mint_data,
    };
    assert!(send(svm, vec![create_ata, mint_to], &[payer]));
    token_acc
}

fn token_balance(svm: &LiteSVM, token_account: &Pubkey) -> u64 {
    let acc = svm.get_account(token_account).expect("token account missing");
    assert_eq!(acc.data.len(), TOKEN_ACCOUNT_LEN);
    u64::from_le_bytes(acc.data[64..72].try_into().unwrap())
}

struct Fixture {
    svm: LiteSVM,
    program_id: Pubkey,
    buyer: Keypair,
    seller: Keypair,
    mint: Pubkey,
    mint_authority: Keypair,
    agreement_id: [u8; 16],
    terms_hash: [u8; 32],
    agreement_pda: Pubkey,
    vault: Pubkey,
}

fn fixture() -> Fixture {
    let program_id = trustlink_escrow::id();
    let mut svm = LiteSVM::new();
    let bytes = include_bytes!(concat!(
        env!("CARGO_TARGET_TMPDIR"),
        "/../deploy/trustlink_escrow.so"
    ));
    svm.add_program(program_id, bytes).unwrap();

    let buyer = Keypair::new();
    let seller = Keypair::new();
    let mint_authority = Keypair::new();
    airdrop(&mut svm, &buyer.pubkey(), 10 * 1_000_000_000);
    airdrop(&mut svm, &seller.pubkey(), 10 * 1_000_000_000);
    airdrop(&mut svm, &mint_authority.pubkey(), 10 * 1_000_000_000);

    // Buyer creates the mint and holds the supply; seller gets an ATA too.
    let mint = create_mint(&mut svm, &buyer, &mint_authority.pubkey());
    create_ata_and_mint(&mut svm, &mint_authority, &buyer.pubkey(), &mint, 1_000_000);
    create_ata_and_mint(&mut svm, &mint_authority, &seller.pubkey(), &mint, 0);

    let agreement_id = [7u8; 16];
    let terms_hash = [9u8; 32];
    let (agreement_pda, _) = Pubkey::find_program_address(
        &[trustlink_escrow::constants::AGREEMENT_SEED, agreement_id.as_ref()],
        &program_id,
    );
    let vault = ata(&agreement_pda, &mint);

    Fixture {
        svm,
        program_id,
        buyer,
        seller,
        mint,
        mint_authority,
        agreement_id,
        terms_hash,
        agreement_pda,
        vault,
    }
}

fn initialize_ix(f: &Fixture) -> Instruction {
    Instruction::new_with_bytes(
        f.program_id,
        &trustlink_escrow::instruction::Initialize {
            agreement_id: f.agreement_id,
            terms_hash: f.terms_hash,
            buyer: f.buyer.pubkey(),
            seller: f.seller.pubkey(),
            total_amount: 100_000,
        }
        .data(),
        trustlink_escrow::accounts::Initialize {
            payer: f.buyer.pubkey(),
            agreement: f.agreement_pda,
            vault: f.vault,
            token_mint: f.mint,
            token_program: TOKEN_PROGRAM,
            associated_token_program: ATA_PROGRAM,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    )
}

fn fund_ix(f: &Fixture, amount: u64) -> Instruction {
    Instruction::new_with_bytes(
        f.program_id,
        &trustlink_escrow::instruction::Fund { amount }.data(),
        trustlink_escrow::accounts::Fund {
            buyer: f.buyer.pubkey(),
            agreement: f.agreement_pda,
            buyer_token_account: ata(&f.buyer.pubkey(), &f.mint),
            vault: f.vault,
            token_mint: f.mint,
            token_program: TOKEN_PROGRAM,
        }
        .to_account_metas(None),
    )
}

fn release_ix(f: &Fixture, amount: u64) -> Instruction {
    Instruction::new_with_bytes(
        f.program_id,
        &trustlink_escrow::instruction::Release { amount }.data(),
        trustlink_escrow::accounts::Release {
            buyer: f.buyer.pubkey(),
            agreement: f.agreement_pda,
            seller_token_account: ata(&f.seller.pubkey(), &f.mint),
            vault: f.vault,
            seller: f.seller.pubkey(),
            token_mint: f.mint,
            token_program: TOKEN_PROGRAM,
        }
        .to_account_metas(None),
    )
}

fn cancel_ix(f: &Fixture) -> Instruction {
    Instruction::new_with_bytes(
        f.program_id,
        &trustlink_escrow::instruction::Cancel {}.data(),
        trustlink_escrow::accounts::Cancel {
            signer: f.seller.pubkey(),
            agreement: f.agreement_pda,
            buyer_token_account: ata(&f.buyer.pubkey(), &f.mint),
            vault: f.vault,
            buyer: f.buyer.pubkey(),
            token_mint: f.mint,
            token_program: TOKEN_PROGRAM,
        }
        .to_account_metas(None),
    )
}

fn agreement_state(f: &Fixture) -> trustlink_escrow::state::Agreement {
    let acc = f.svm.get_account(&f.agreement_pda).unwrap();
    let mut data: &[u8] = &acc.data;
    trustlink_escrow::state::Agreement::try_deserialize(&mut data).unwrap()
}

#[test]
fn initialize_sets_state_and_vault() {
    let mut f = fixture();
    let ix = initialize_ix(&f);
    assert!(send(&mut f.svm, vec![ix], &[&f.buyer]));

    let state = agreement_state(&f);
    assert_eq!(state.agreement_id, f.agreement_id);
    assert_eq!(state.terms_hash, f.terms_hash);
    assert_eq!(state.buyer, f.buyer.pubkey());
    assert_eq!(state.seller, f.seller.pubkey());
    assert_eq!(state.token_mint, f.mint);
    assert_eq!(state.total_amount, 100_000);
    assert_eq!(state.funded_amount, 0);
    assert_eq!(state.released_amount, 0);
    assert_eq!(
        state.status,
        trustlink_escrow::state::AgreementStatus::Pending
    );
    assert_eq!(token_balance(&f.svm, &f.vault), 0);
}

#[test]
fn full_lifecycle_fund_release_complete() {
    let mut f = fixture();
    let ix = initialize_ix(&f);
    assert!(send(&mut f.svm, vec![ix], &[&f.buyer]));
    let ix = fund_ix(&f, 60_000);
    assert!(send(&mut f.svm, vec![ix], &[&f.buyer]));

    let state = agreement_state(&f);
    assert_eq!(state.status, trustlink_escrow::state::AgreementStatus::Active);
    assert_eq!(state.funded_amount, 60_000);
    assert_eq!(token_balance(&f.svm, &f.vault), 60_000);

    // Partial release to seller.
    let ix = release_ix(&f, 25_000);
    assert!(send(&mut f.svm, vec![ix], &[&f.buyer]));
    let state = agreement_state(&f);
    assert_eq!(state.released_amount, 25_000);
    assert_eq!(state.status, trustlink_escrow::state::AgreementStatus::Active);
    assert_eq!(token_balance(&f.svm, &ata(&f.seller.pubkey(), &f.mint)), 25_000);
    assert_eq!(token_balance(&f.svm, &f.vault), 35_000);

    // Releasing the remainder completes the agreement.
    let ix = release_ix(&f, 35_000);
    assert!(send(&mut f.svm, vec![ix], &[&f.buyer]));
    let state = agreement_state(&f);
    assert_eq!(state.status, trustlink_escrow::state::AgreementStatus::Completed);
    assert_eq!(token_balance(&f.svm, &f.vault), 0);
    assert_eq!(token_balance(&f.svm, &ata(&f.seller.pubkey(), &f.mint)), 60_000);
}

#[test]
fn cancel_refunds_unreleased_to_buyer() {
    let mut f = fixture();
    let ix = initialize_ix(&f);
    assert!(send(&mut f.svm, vec![ix], &[&f.buyer]));
    let ix = fund_ix(&f, 40_000);
    assert!(send(&mut f.svm, vec![ix], &[&f.buyer]));
    let ix = release_ix(&f, 10_000);
    assert!(send(&mut f.svm, vec![ix], &[&f.buyer]));

    let buyer_before = token_balance(&f.svm, &ata(&f.buyer.pubkey(), &f.mint));
    // Seller may also cancel; refund goes to the buyer regardless.
    let ix = cancel_ix(&f);
    assert!(send(&mut f.svm, vec![ix], &[&f.seller]));

    let state = agreement_state(&f);
    assert_eq!(state.status, trustlink_escrow::state::AgreementStatus::Cancelled);
    assert_eq!(token_balance(&f.svm, &f.vault), 0);
    assert_eq!(
        token_balance(&f.svm, &ata(&f.buyer.pubkey(), &f.mint)),
        buyer_before + 30_000
    );
}

#[test]
fn rejects_invalid_transitions() {
    let mut f = fixture();
    // Fund before initialize -> agreement account missing -> fails.
    let ix = fund_ix(&f, 1_000);
    assert!(!send(&mut f.svm, vec![ix], &[&f.buyer]));

    let ix = initialize_ix(&f);
    assert!(send(&mut f.svm, vec![ix], &[&f.buyer]));

    // Release before funding -> InvalidStatus.
    let ix = release_ix(&f, 1_000);
    assert!(!send(&mut f.svm, vec![ix], &[&f.buyer]));

    let ix = fund_ix(&f, 10_000);
    assert!(send(&mut f.svm, vec![ix], &[&f.buyer]));

    // Over-release beyond funded -> InsufficientFunds.
    let ix = release_ix(&f, 20_000);
    assert!(!send(&mut f.svm, vec![ix], &[&f.buyer]));

    // Seller cannot fund (has_one = buyer).
    let seller_fund = Instruction::new_with_bytes(
        f.program_id,
        &trustlink_escrow::instruction::Fund { amount: 1 }.data(),
        trustlink_escrow::accounts::Fund {
            buyer: f.seller.pubkey(),
            agreement: f.agreement_pda,
            buyer_token_account: ata(&f.seller.pubkey(), &f.mint),
            vault: f.vault,
            token_mint: f.mint,
            token_program: TOKEN_PROGRAM,
        }
        .to_account_metas(None),
    );
    assert!(!send(&mut f.svm, vec![seller_fund], &[&f.seller]));

    // Double initialize of the same PDA fails.
    let ix = initialize_ix(&f);
    assert!(!send(&mut f.svm, vec![ix], &[&f.buyer]));
}
