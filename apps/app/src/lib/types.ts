/** Shared DTO types mirroring services/api JSON contracts. */

export interface Wallet {
  address: string;
  network: string;
  provider: string | null;
  verified_at: string | null;
}

export interface User {
  id: string;
  username: string | null;
  display_name: string | null;
  wallets: Wallet[];
}

export type ParticipantRole = "buyer" | "seller";
export type AgreementStatus =
  | "draft"
  | "pending_acceptance"
  | "changes_requested"
  | "active"
  | "completed"
  | "cancelled"
  | "disputed";

export interface AgreementSummary {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  status: AgreementStatus;
  network: string;
  token_mint: string;
  token_decimals: number;
  amount_base_units: number;
  terms_version: number;
  change_request_note: string | null;
  my_role: ParticipantRole;
  created_at: string;
  updated_at: string;
}

export interface Participant {
  user_id: string;
  role: ParticipantRole;
  invitation_status: "invited" | "accepted" | "declined" | "revoked";
  is_me: boolean;
  wallet_address: string | null;
  accepted_at: string | null;
}

export interface Milestone {
  id: string;
  position: number;
  title: string;
  description: string | null;
  amount_base_units: number;
  deadline: string | null;
  status: string;
}

/** Agreement detail: agreement fields are flattened at top level. */
export interface AgreementDetail extends AgreementSummary {
  terms: Record<string, unknown>;
  terms_hash: string;
  participants: Participant[];
  milestones: Milestone[];
}

export interface MilestoneInput {
  title: string;
  description?: string | undefined;
  amount_base_units: number;
  deadline?: string | undefined;
}

export interface CreateAgreementInput {
  title: string;
  description?: string | undefined;
  token_mint: string;
  token_decimals: number;
  amount_base_units: number;
  my_role: ParticipantRole;
  counterparty_wallet: string;
  network?: string | undefined;
  milestones: MilestoneInput[];
}

/** Revised terms for a changes_requested agreement (parties stay fixed). */
export interface ReviseAgreementInput {
  title: string;
  description?: string | undefined;
  token_mint: string;
  token_decimals: number;
  amount_base_units: number;
  milestones: MilestoneInput[];
}
