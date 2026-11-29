// import { useCallback, useEffect, useState } from "react";
// import { ScrollView, Text, View } from "react-native";
// import { router, useLocalSearchParams } from "expo-router";

// import { Badge, Button, Card, DetailRow, Screen } from "@/components/ui";
// import { agreementsApi, ApiError, escrowApi, type EscrowAction } from "@/lib/api";
// import { useAuth } from "@/lib/auth";
// import { signTransaction as devSignTransaction } from "@/lib/solana";
// import { useSolanaWallet } from "@/lib/solana-wallet";
// import { formatToken, shortAddress } from "@/lib/format";
// import type { AgreementDetail } from "@/lib/types";

// const STATUS_TONE: Record<string, "neutral" | "success" | "warning" | "danger" | "info"> = {
//   draft: "neutral",
//   pending_acceptance: "warning",
//   active: "info",
//   completed: "success",
//   cancelled: "neutral",
//   disputed: "danger",
// };

// const STATUS_LABEL: Record<string, string> = {
//   draft: "Draft",
//   pending_acceptance: "Awaiting acceptance",
//   active: "Active",
//   completed: "Completed",
//   cancelled: "Cancelled",
//   disputed: "Disputed",
// };

// const ROLE_LABEL = { buyer: "Buyer", seller: "Seller" } as const;

// export default function AgreementDetailScreen() {
//   const { id } = useLocalSearchParams<{ id: string }>();
//   const { token, user } = useAuth();
//   const solana = useSolanaWallet();
//   const [detail, setDetail] = useState<AgreementDetail | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [busy, setBusy] = useState<string | null>(null);
//   const [actionError, setActionError] = useState<string | null>(null);

//   const load = useCallback(async () => {
//     if (!token || !id) return;
//     try {
//       setDetail(await agreementsApi.get(token, id));
//       setError(null);
//     } catch (e) {
//       setError(e instanceof ApiError ? `${e.code}: ${e.message}` : "failed to load");
//     }
//   }, [token, id]);

//   useEffect(() => {
//     load();
//   }, [load]);

//   const escrowAct = async (action: EscrowAction) => {
//     if (!token || !id) return;
//     setBusy(`escrow:${action}`);
//     setActionError(null);
//     try {
//       const prep = await escrowApi.prepare(
//         token,
//         id,
//         action,
//         detail?.amount_base_units ?? undefined,
//       );
//       const signed = solana.connected
//         ? await solana.signTransaction(prep.transaction)
//         : await devSignTransaction(prep.transaction);
//       const res = await escrowApi.submit(token, id, signed);
//       // Signature surfaced via actionError slot until M6 status sync lands.
//       setActionError(`on-chain tx submitted: ${res.signature.slice(0, 16)}…`);
//       await load();
//     } catch (e) {
//       setActionError(
//         e instanceof ApiError ? `${e.code}: ${e.message}` : "escrow tx failed",
//       );
//     } finally {
//       setBusy(null);
//     }
//   };

//   const act = async (kind: "accept" | "decline" | "cancel") => {
//     if (!token || !id) return;
//     setBusy(kind);
//     setActionError(null);
//     try {
//       if (kind === "accept") {
//         setDetail(await agreementsApi.accept(token, id));
//       } else if (kind === "decline") {
//         await agreementsApi.decline(token, id);
//         await load();
//       } else {
//         await agreementsApi.cancel(token, id);
//         await load();
//       }
//     } catch (e) {
//       setActionError(e instanceof ApiError ? `${e.code}: ${e.message}` : "action failed");
//     } finally {
//       setBusy(null);
//     }
//   };

//   if (error) {
//     return (
//       <Screen>
//         <Card>
//           <Text className="text-body text-danger">{error}</Text>
//           <Button label="Back" variant="secondary" onPress={() => router.back()} />
//         </Card>
//       </Screen>
//     );
//   }
//   if (!detail) {
//     return (
//       <Screen>
//         <Text className="text-body text-textSecondary p-4">Loading…</Text>
//       </Screen>
//     );
//   }

//   const myParticipant = detail.participants.find((p) => p.is_me);
//   const iAmCreator = user != null && detail.creator_id === user.id;
//   const canAccept =
//     detail.status === "pending_acceptance" &&
//     myParticipant?.invitation_status === "invited";
//   const canDecline = canAccept;
//   const canCancel = detail.status === "pending_acceptance" && iAmCreator;

//   return (
//     <Screen>
//       <ScrollView className="flex-1">
//         <View className="gap-4 pb-10">
//           <View className="flex-row items-start justify-between gap-3">
//             <Text className="text-pageTitle text-textPrimary shrink">
//               {detail.title}
//             </Text>
//             <Badge
//               label={STATUS_LABEL[detail.status] ?? detail.status}
//               tone={STATUS_TONE[detail.status] ?? "neutral"}
//             />
//           </View>
//           {detail.description ? (
//             <Text className="text-body text-textSecondary">{detail.description}</Text>
//           ) : null}

//           <Card>
//             <Text className="text-cardTitle text-textPrimary mb-2">Terms</Text>
//             <DetailRow label="Your role" value={ROLE_LABEL[detail.my_role]} />
//             <DetailRow
//               label="Amount"
//               value={`${formatToken(detail.amount_base_units, detail.token_decimals)} tokens`}
//             />
//             <DetailRow label="Token mint" value={shortAddress(detail.token_mint, 6)} />
//             <DetailRow label="Network" value={detail.network} />
//             <DetailRow label="Terms version" value={`v${detail.terms_version}`} />
//             <DetailRow label="Terms hash" value={shortAddress(detail.terms_hash, 8)} />
//           </Card>

//           <Card>
//             <Text className="text-cardTitle text-textPrimary mb-2">
//               Participants
//             </Text>
//             {detail.participants.map((p) => (
//               <DetailRow
//                 key={p.user_id}
//                 label={`${ROLE_LABEL[p.role]}${p.is_me ? " (you)" : ""}`}
//                 value={`${shortAddress(p.wallet_address ?? p.user_id, 6)} · ${p.invitation_status}`}
//               />
//             ))}
//           </Card>

//           <Card>
//             <Text className="text-cardTitle text-textPrimary mb-2">Milestones</Text>
//             {detail.milestones.map((m) => (
//               <View
//                 key={m.id}
//                 className="flex-row gap-3 py-3 border-b border-border"
//               >
//                 <View className="flex-1">
//                   <Text className="text-body text-textPrimary font-sansSemibold">
//                     {m.position}. {m.title}
//                   </Text>
//                   {m.description ? (
//                     <Text className="text-meta text-textSecondary mt-1">
//                       {m.description}
//                     </Text>
//                   ) : null}
//                   {m.deadline ? (
//                     <Text className="text-meta text-textSecondary mt-1">
//                       Due {new Date(m.deadline).toLocaleDateString()}
//                     </Text>
//                   ) : null}
//                 </View>
//                 <View className="items-end gap-1">
//                   <Text className="text-body text-textPrimary font-sansBold">
//                     {formatToken(m.amount_base_units, detail.token_decimals)}
//                   </Text>
//                   <Badge label={m.status} tone="neutral" />
//                 </View>
//               </View>
//             ))}
//           </Card>

//           {actionError ? (
//             <Text className="text-body text-danger">{actionError}</Text>
//           ) : null}

//           <View className="gap-3 mt-2">
//             {canAccept ? (
//               <Button
//                 label="Accept agreement"
//                 loading={busy === "accept"}
//                 onPress={() => act("accept")}
//               />
//             ) : null}
//             {canDecline ? (
//               <Button
//                 label="Decline"
//                 variant="secondary"
//                 loading={busy === "decline"}
//                 onPress={() => act("decline")}
//               />
//             ) : null}
//             {canCancel ? (
//               <Button
//                 label="Cancel agreement"
//                 variant="danger"
//                 loading={busy === "cancel"}
//                 onPress={() => act("cancel")}
//               />
//             ) : null}
//             {detail.status === "active" ? (
//               <>
//                 {detail.my_role === "buyer" ? (
//                   <>
//                     <Button
//                       label="Initialize escrow"
//                       variant="secondary"
//                       loading={busy === "escrow:initialize"}
//                       onPress={() => escrowAct("initialize")}
//                     />
//                     <Button
//                       label="Fund escrow"
//                       loading={busy === "escrow:fund"}
//                       onPress={() => escrowAct("fund")}
//                     />
//                     <Button
//                       label="Release payment"
//                       variant="secondary"
//                       loading={busy === "escrow:release"}
//                       onPress={() => escrowAct("release")}
//                     />
//                   </>
//                 ) : null}
//                 <Button
//                   label="Cancel on-chain escrow"
//                   variant="danger"
//                   loading={busy === "escrow:cancel"}
//                   onPress={() => escrowAct("cancel")}
//                 />
//               </>
//             ) : null}
//           </View>
//         </View>
//       </ScrollView>
//     </Screen>
//   );
// }


import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from "react-native";

import { Screen, Skeleton } from "@/components/ui";
import {
  agreementsApi,
  ApiError,
  escrowApi,
  type EscrowAction,
  type EscrowState,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { signTransaction as devSignTransaction } from "@/lib/solana";
import { useSolanaWallet } from "@/lib/solana-wallet";
import { formatToken, shortAddress } from "@/lib/format";
import type { AgreementDetail } from "@/lib/types";

const tabs = ["Overview", "Milestones", "Activity", "Evidence", "Disputes"] as const;

/** Circle devnet USDC — displayed as "USDC"; other mints show "tokens". */
const USDC_MINT = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";
type Tab = (typeof tabs)[number];

type Party = {
  id: string;
  name: string;
  handle?: string | undefined;
  role: string;
  isCurrentUser?: boolean | undefined;
};

type Milestone = {
  id: string;
  title: string;
  amountLabel?: string;
  statusLabel: string;
  complete: boolean;
};

type DetailsItem = {
  id: string;
  title: string;
  description?: string;
};

export type AgreementDetailsProps = {
  title: string;
  status: string;
  currentUserName: string;
  totalAmountLabel: string;
  deadlineLabel?: string | undefined;
  parties: Party[];
  milestones: Milestone[];
  activity?: DetailsItem[];
  evidence?: DetailsItem[];
  disputes?: DetailsItem[];
  shareUrl?: string | undefined;
  onMarkComplete?: (milestoneId: string) => Promise<void>;
  actions?: ReactNode;
};

const statusStyles: Record<string, { label: string; className: string }> = {
  active: {
    label: "Active",
    className: "bg-[#C9F5E5] text-[#006753]",
  },
  completed: {
    label: "Completed",
    className: "bg-[#C9F5E5] text-[#006753]",
  },
  pending_acceptance: {
    label: "Awaiting acceptance",
    className: "bg-[#FFF0D8] text-[#8C410B]",
  },
  changes_requested: {
    label: "Changes requested",
    className: "bg-[#FFF0D8] text-[#8C410B]",
  },
  disputed: {
    label: "Disputed",
    className: "bg-[#FFF0D8] text-[#8C410B]",
  },
  draft: {
    label: "Draft",
    className: "bg-[#EDF0F3] text-[#475467]",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-[#EDF0F3] text-[#475467]",
  },
};

const panelClass =
  "min-w-0 w-full gap-4 rounded-2xl bg-white p-4 shadow-md lg:flex-1";

function Avatar({ name, dark = false }: { name: string; dark?: boolean | undefined }) {
  const letters = Array.from(name.trim()).slice(0, 2).join("").toUpperCase();

  return (
    <View
      className={`h-10 w-10 shrink-0 items-center justify-center rounded-full ${
        dark ? "bg-[#082B35]" : "bg-[#DDE8FF]"
      }`}
    >
      <Text
        className={`text-xs font-sansSemibold ${
          dark ? "text-white" : "text-[#294E97]"
        }`}
      >
        {letters || "?"}
      </Text>
    </View>
  );
}

function SummaryCard({
  icon,
  value,
  label,
}: {
  icon: "cash-outline" | "flag-outline" | "calendar-outline";
  value: string;
  label: string;
}) {
  return (
    <View className="min-w-[110px] flex-1 flex-row items-start gap-2 rounded-xl bg-white p-3 shadow-md sm:p-4">
      <Ionicons name={icon} size={16} color="#008577" />

      <View className="min-w-0 flex-1 gap-1">
        <Text className="text-sm font-sansSemibold leading-5 text-[#10202D] sm:text-base">
          {value}
        </Text>
        <Text className="text-xs font-sans leading-4 text-[#475C69]">
          {label}
        </Text>
      </View>
    </View>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="header"
      className="text-sm font-sansSemibold text-[#10202D] sm:text-base"
    >
      {children}
    </Text>
  );
}

function ProjectParties({ parties }: { parties: Party[] }) {
  return (
    <View className={panelClass}>
      <SectionTitle>Project Parties</SectionTitle>

      {parties.length === 0 && (
        <Text className="text-sm font-sans text-[#475C69]">
          No parties have been added yet.
        </Text>
      )}

      {parties.map((party) => (
        <View
          key={party.id}
          className="flex-row items-center gap-3 rounded-xl bg-[#F5F8FA] p-3 h-"
        >
          <Avatar name={party.name} dark={party.isCurrentUser} />

          <View className="min-w-0 flex-1 gap-0.5">
            <Text className="text-sm font-sansSemibold text-[#10202D]">
              {party.isCurrentUser ? "You" : party.name}
            </Text>

            {party.handle && (
              <Text className="text-xs font-sans text-[#475C69]">
                {party.handle}
              </Text>
            )}

            <Text className="text-xs font-sans text-[#475C69]">
              {party.role}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function MilestoneRow({ milestone }: { milestone: Milestone }) {
  return (
    <View className="flex-row items-start gap-3">
      <View className="h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E9E4FF]">
        <Ionicons name="flag" size={15} color="#6447B5" />
      </View>

      <View className="min-w-0 flex-1 gap-1">
        <Text className="text-sm font-sansSemibold text-[#10202D]">
          {milestone.title}
        </Text>

        {milestone.amountLabel && (
          <View className="flex-row items-center gap-1">
            <Ionicons name="cash-outline" size={13} color="#008577" />
            <Text className="text-xs font-sans text-[#475C69]">
              {milestone.amountLabel}
            </Text>
          </View>
        )}
      </View>

      <Text className="overflow-hidden rounded-full bg-[#E0F7EF] px-2.5 py-1 text-xs font-sansSemibold text-[#006753]">
        {milestone.statusLabel}
      </Text>
    </View>
  );
}

function DetailsList({
  title,
  items,
  emptyText,
}: {
  title: string;
  items: DetailsItem[];
  emptyText: string;
}) {
  return (
    <View className={panelClass}>
      <SectionTitle>{title}</SectionTitle>

      {items.length === 0 && (
        <Text className="text-sm font-sans text-[#475C69]">{emptyText}</Text>
      )}

      {items.map((item) => (
        <View key={item.id} className="gap-1 border-b border-[#E9EFF1] pb-3">
          <Text className="text-sm font-sansSemibold text-[#10202D]">
            {item.title}
          </Text>
          {item.description && (
            <Text className="text-xs font-sans leading-4 text-[#475C69]">
              {item.description}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

export function AgreementDetails({
  title,
  status,
  currentUserName,
  totalAmountLabel,
  deadlineLabel,
  parties,
  milestones,
  activity = [],
  evidence = [],
  disputes = [],
  shareUrl,
  onMarkComplete,
  actions,
}: AgreementDetailsProps) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const completed = milestones.filter((milestone) => milestone.complete).length;
  const progress = milestones.length
    ? Math.round((completed / milestones.length) * 100)
    : 0;
  const nextMilestone = milestones.find((milestone) => !milestone.complete);

  const badge = statusStyles[status] ?? {
    label: status,
    className: "bg-[#EDF0F3] text-[#475467]",
  };

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/agreements");
    }
  }

  async function shareAgreement() {
    setError(null);

    try {
      await Share.share({
        message: shareUrl ? `${title}\n${shareUrl}` : title,
      });
    } catch {
      setError("Sharing is unavailable on this device.");
    }
  }

  async function markComplete() {
    if (!nextMilestone || !onMarkComplete || saving) return;

    setError(null);
    setSaving(true);

    try {
      await onMarkComplete(nextMilestone.id);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not complete the milestone.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-2 pb-8 pt-2 sm:px-4"
      >
        <View className="flex-row items-center justify-between gap-2">
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            className="min-h-[44px] flex-row items-center gap-2"
          >
            <Ionicons name="arrow-back" size={17} color="#10202D" />
            <Text className="text-sm font-sansSemibold text-[#10202D]">
              Back
            </Text>
          </Pressable>

          <View className="flex-row items-center gap-2 sm:gap-4">
            <Pressable
              onPress={() => void shareAgreement()}
              accessibilityRole="button"
              className="min-h-[44px] flex-row items-center gap-1.5 px-2"
            >
              <Ionicons name="share-outline" size={17} color="#10202D" />
              <Text className="text-sm font-sansSemibold text-[#10202D]">
                Share
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/profile")}
              accessibilityRole="button"
              accessibilityLabel={`Open profile for ${currentUserName}`}
            >
              <Avatar name={currentUserName} dark />
            </Pressable>

            <Pressable
              onPress={() => setMenuOpen((open) => !open)}
              accessibilityRole="button"
              accessibilityLabel="More agreement options"
              accessibilityState={{ expanded: menuOpen }}
              className="h-11 w-10 items-center justify-center"
            >
              <Ionicons name="ellipsis-horizontal" size={20} color="#10202D" />
            </Pressable>
          </View>
        </View>

        {menuOpen && (
          <View className="items-end gap-1 rounded-xl bg-white p-3 shadow-md">
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                setTab("Activity");
              }}
              className="min-h-[44px] justify-center px-3"
              accessibilityRole="button"
            >
              <Text className="text-sm font-sansSemibold text-[#10202D]">
                View activity
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setMenuOpen(false);
                router.push("/agreements");
              }}
              className="min-h-[44px] justify-center px-3"
              accessibilityRole="button"
            >
              <Text className="text-sm font-sansSemibold text-[#10202D]">
                All agreements
              </Text>
            </Pressable>
          </View>
        )}

        <View className="flex-row flex-wrap items-center gap-3">
          <Text
            accessibilityRole="header"
            className="text-[28px] font-sansSemibold leading-8 tracking-tight text-[#10202D]"
          >
            {title}
          </Text>

          <Text
            className={`overflow-hidden rounded-full px-3 py-1 text-xs font-sansSemibold ${badge.className}`}
          >
            {badge.label}
          </Text>
        </View>

        <View className="flex-row flex-wrap gap-3">
          <SummaryCard
            icon="cash-outline"
            label="Total Amount"
            value={totalAmountLabel}
          />
          <SummaryCard
            icon="flag-outline"
            label="Milestones"
            value={`${completed} / ${milestones.length}`}
          />
          <SummaryCard
            icon="calendar-outline"
            label="Deadline"
            value={deadlineLabel || "No deadline"}
          />
        </View>

        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Agreement progress"
          accessibilityValue={{ min: 0, max: 100, now: progress }}
          className="flex-row items-center gap-2.5"
        >
          <Text className="text-xs font-sansSemibold text-[#00675F]">
            {progress}%
          </Text>
          <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E2ECEB]">
            <View
              className="h-full rounded-full bg-[#008577]"
              style={{ width: `${progress}%` }}
            />
          </View>
          <Text className="text-xs font-sans text-[#526574]">
            {progress}% Complete
          </Text>
        </View>

        {actions}

        <View className="border-b border-[#E1EAED]">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="grow"
          >
            <View
              accessibilityRole="tablist"
              className="grow flex-row justify-center gap-3 sm:gap-6"
            >
              {tabs.map((item) => {
                const active = tab === item;

                return (
                  <Pressable
                    key={item}
                    onPress={() => setTab(item)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    className={`min-h-[44px] shrink-0 items-center justify-center border-b-2 px-2 ${
                      active ? "border-[#008577]" : "border-transparent"
                    }`}
                  >
                    <Text
                      className={`text-sm font-sansSemibold ${
                        active ? "text-[#00675F]" : "text-[#475C69]"
                      }`}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {error && (
          <Text accessibilityRole="alert" className="text-sm font-sans text-[#B42318]">
            {error}
          </Text>
        )}

        {tab === "Overview" && (
          <View className="gap-4 lg:flex-row lg:items-stretch">
            <ProjectParties parties={parties} />

            <View className={panelClass}>
              <SectionTitle>Next Milestone</SectionTitle>

              {nextMilestone ? (
                <>
                  <MilestoneRow milestone={nextMilestone} />

                  {onMarkComplete && (
                    <Pressable
                      onPress={() => void markComplete()}
                      disabled={saving}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: saving, busy: saving }}
                      className="mt-2 min-h-[44px] items-center justify-center rounded-xl bg-[#00675F] px-4 active:bg-[#004B46] disabled:opacity-60"
                    >
                      <Text className="text-sm font-sansSemibold text-white">
                        {saving ? "Updating…" : "Mark Complete"}
                      </Text>
                    </Pressable>
                  )}
                </>
              ) : (
                <Text className="text-sm font-sans text-[#475C69]">
                  {milestones.length
                    ? "All milestones are complete."
                    : "No milestones have been added yet."}
                </Text>
              )}
            </View>
          </View>
        )}

        {tab === "Milestones" && (
          <View className={panelClass}>
            <SectionTitle>Milestones</SectionTitle>
            {milestones.length === 0 && (
              <Text className="text-sm font-sans text-[#475C69]">
                No milestones have been added yet.
              </Text>
            )}
            {milestones.map((milestone) => (
              <MilestoneRow key={milestone.id} milestone={milestone} />
            ))}
          </View>
        )}

        {tab === "Activity" && (
          <DetailsList title="Activity" items={activity} emptyText="No agreement activity yet." />
        )}

        {tab === "Evidence" && (
          <DetailsList title="Evidence" items={evidence} emptyText="No evidence has been added yet." />
        )}

        {tab === "Disputes" && (
          <DetailsList title="Disputes" items={disputes} emptyText="No disputes have been opened." />
        )}
      </ScrollView>
    </Screen>
  );
}
// ---------- data-connected screen ----------

const ROLE_LABEL = { buyer: "Buyer", seller: "Seller" } as const;

function ActionButton({
  label,
  onPress,
  loading,
  danger = false,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: loading, busy: loading }}
      className={`min-h-[44px] items-center justify-center rounded-xl px-4 ${
        danger ? "bg-[#B42318]" : "bg-[#00675F]"
      } active:opacity-80 disabled:opacity-50`}
    >
      <Text className="text-sm font-sansSemibold text-white">
        {loading ? "Working…" : label}
      </Text>
    </Pressable>
  );
}

export default function AgreementDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token, user } = useAuth();
  const { toast } = useToast();
  const solana = useSolanaWallet();
  const [detail, setDetail] = useState<AgreementDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [changeNote, setChangeNote] = useState("");
  const [showChangeForm, setShowChangeForm] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [showFundReview, setShowFundReview] = useState(false);
  const [escrowState, setEscrowState] = useState<EscrowState | null>(null);

  const load = useCallback(async () => {
    if (!token || !id) return;
    try {
      const [d, s] = await Promise.all([
        agreementsApi.get(token, id),
        // Null until the API serves /escrow/state — treated as "unknown"
        // and falls back to showing the full action set.
        escrowApi.state(token, id).catch(() => null),
      ]);
      setDetail(d);
      setEscrowState(s);
      setError(null);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? `${e.code}: ${e.message}`
          : "Failed to load agreement",
      );
    }
  }, [token, id]);

  useEffect(() => {
    load();
  }, [load]);

  const escrowAct = async (action: EscrowAction) => {
    if (!token || !id) return;
    setBusy(`escrow:${action}`);
    setActionError(null);
    try {
      const prep = await escrowApi.prepare(
        token,
        id,
        action,
        detail?.amount_base_units ?? undefined,
      );
      const signed = solana.connected
        ? await solana.signTransaction(prep.transaction)
        : await devSignTransaction(prep.transaction);
      const res = await escrowApi.submit(token, id, signed, action);
      toast(
        `Transaction submitted: ${res.signature.slice(0, 12)}… — awaiting confirmation`,
        "success",
      );
      setActionError(`On-chain tx submitted: ${res.signature.slice(0, 16)}…`);
      await load();
    } catch (e) {
      const msg =
        e instanceof ApiError ? `${e.code}: ${e.message}` : "Escrow transaction failed";
      toast(msg, "error");
      setActionError(msg);
    } finally {
      setBusy(null);
    }
  };

  const act = async (kind: "accept" | "decline" | "cancel" | "request-changes") => {
    if (!token || !id) return;
    setBusy(kind);
    setActionError(null);
    try {
      if (kind === "accept") {
        setDetail(await agreementsApi.accept(token, id));
        toast("Agreement accepted — it's now active.", "success");
      } else if (kind === "decline") {
        await agreementsApi.decline(token, id);
        await load();
        toast("Agreement declined.", "info");
      } else if (kind === "request-changes") {
        setDetail(
          await agreementsApi.requestChanges(
            token,
            id,
            changeNote.trim() || undefined,
          ),
        );
        setShowChangeForm(false);
        setChangeNote("");
        toast("Change request sent to the creator.", "success");
      } else {
        await agreementsApi.cancel(token, id);
        await load();
        toast("Agreement cancelled.", "info");
      }
    } catch (e) {
      const msg =
        e instanceof ApiError ? `${e.code}: ${e.message}` : "Action failed";
      toast(msg, "error");
      setActionError(msg);
    } finally {
      setBusy(null);
    }
  };

  const inviteUrl = () => {
    const path = `/invite/${id}`;
    return Platform.OS === "web" && typeof window !== "undefined"
      ? `${window.location.origin}${path}`
      : Linking.createURL(path);
  };

  const copyInviteLink = async () => {
    try {
      await Clipboard.setStringAsync(inviteUrl());
      setLinkCopied(true);
      toast("Invite link copied to clipboard.", "success");
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setActionError("Could not copy the invite link");
    }
  };

  const shareInviteLink = async () => {
    try {
      await Share.share({ message: inviteUrl(), url: inviteUrl() });
    } catch {
      /* user dismissed */
    }
  };

  if (error) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Text className="text-center text-sm text-[#B42318]">{error}</Text>
          <Pressable
            onPress={() => router.back()}
            className="min-h-[44px] items-center justify-center rounded-xl bg-[#00675F] px-5"
          >
            <Text className="text-sm font-sansSemibold text-white">Go back</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }
  if (!detail) {
    return (
      <Screen>
        <View className="flex-1 gap-4 p-6">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </View>
      </Screen>
    );
  }

  const myParticipant = detail.participants.find((p) => p.is_me);
  const iAmCreator = user != null && detail.creator_id === user.id;
  const canAccept =
    detail.status === "pending_acceptance" &&
    myParticipant?.invitation_status === "invited";
  const canDecline = canAccept;
  const canRequestChanges = canAccept;
  const canCancel = detail.status === "pending_acceptance" && iAmCreator;
  const canRevise = detail.status === "changes_requested" && iAmCreator;
  const canShareInvite =
    iAmCreator &&
    (detail.status === "pending_acceptance" ||
      detail.status === "changes_requested");

  const displayName = user?.display_name ?? user?.username ?? "You";

  const parties = detail.participants.map((p) => ({
    id: p.user_id,
    name: p.is_me
      ? displayName
      : p.wallet_address
        ? shortAddress(p.wallet_address, 4)
        : shortAddress(p.user_id, 4),
    handle: p.wallet_address ? shortAddress(p.wallet_address, 6) : undefined,
    role: ROLE_LABEL[p.role],
    isCurrentUser: p.is_me,
  }));

  const tokenUnit = detail.token_mint === USDC_MINT ? "USDC" : "tokens";

  const milestones = detail.milestones.map((m) => ({
    id: m.id,
    title: m.title,
    amountLabel: `${formatToken(m.amount_base_units, detail.token_decimals)} ${tokenUnit}`,
    statusLabel: m.status,
    complete: m.status === "approved" || m.status === "released",
  }));

  const deadlines = detail.milestones
    .map((m) => m.deadline)
    .filter((d): d is string => !!d)
    .sort();
  const deadlineLabel = deadlines.length
    ? new Date(deadlines[deadlines.length - 1]!).toLocaleDateString()
    : undefined;

  const totalAmountLabel = `${formatToken(detail.amount_base_units, detail.token_decimals)} ${tokenUnit}`;

  const actions = (
    <View className="gap-2">
      {actionError ? (
        <Text className="text-sm text-[#B42318]">{actionError}</Text>
      ) : null}

      {detail.status === "changes_requested" ? (
        <View className="gap-2 rounded-xl bg-[#FFF6E8] p-3">
          <Text className="text-sm font-sansSemibold text-[#8C410B]">
            {iAmCreator
              ? "The invitee requested changes to this agreement."
              : "You requested changes to this agreement."}
          </Text>
          {detail.change_request_note ? (
            <Text className="text-sm font-sans leading-5 text-[#475C69]">
              “{detail.change_request_note}”
            </Text>
          ) : null}
        </View>
      ) : null}

      {canShareInvite ? (
        <View className="flex-row gap-2">
          <View className="flex-1">
            <ActionButton
              label={linkCopied ? "Link copied!" : "Copy invite link"}
              onPress={copyInviteLink}
            />
          </View>
          <View className="flex-1">
            <ActionButton label="Share invite" onPress={shareInviteLink} />
          </View>
        </View>
      ) : null}

      {canRevise ? (
        <ActionButton
          label="Edit & resend invitation"
          onPress={() => router.push(`/agreement/${id}/edit`)}
        />
      ) : null}

      {canRequestChanges && !showChangeForm ? (
        <ActionButton
          label="Request changes"
          onPress={() => setShowChangeForm(true)}
        />
      ) : null}

      {canRequestChanges && showChangeForm ? (
        <View className="gap-2 rounded-xl border border-[#E2EAED] bg-white p-3">
          <Text className="text-sm font-sansSemibold text-[#10202D]">
            What should the creator change?
          </Text>
          <TextInput
            value={changeNote}
            onChangeText={setChangeNote}
            placeholder="e.g. Lower the price to 900 USDC"
            placeholderTextColor="#667A86"
            multiline
            className="min-h-[72px] rounded-lg border border-[#E2EAED] px-3 py-2 text-sm text-[#10202D]"
          />
          <View className="flex-row gap-2">
            <View className="flex-1">
              <ActionButton
                label="Send request"
                loading={busy === "request-changes"}
                onPress={() => act("request-changes")}
              />
            </View>
            <View className="flex-1">
              <Pressable
                onPress={() => setShowChangeForm(false)}
                className="min-h-[44px] items-center justify-center rounded-xl bg-[#EDF0F3] px-4"
              >
                <Text className="text-sm font-sansSemibold text-[#475C69]">
                  Cancel
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}

      {canAccept ? (
        <ActionButton
          label="Accept agreement"
          loading={busy === "accept"}
          onPress={() => act("accept")}
        />
      ) : null}
      {canDecline ? (
        <ActionButton
          label="Decline invitation"
          loading={busy === "decline"}
          onPress={() => act("decline")}
        />
      ) : null}
      {canCancel ? (
        <ActionButton
          label="Cancel agreement"
          danger
          loading={busy === "cancel"}
          onPress={() => act("cancel")}
        />
      ) : null}

      {detail.status === "active" ? (
        <View className="gap-2">
          {showFundReview && detail.my_role === "buyer" ? (
            <View className="gap-2 rounded-xl border border-[#E2EAED] bg-white p-3">
              <Text className="text-sm font-sansSemibold text-[#10202D]">
                Fund escrow
              </Text>
              <View className="gap-1 rounded-lg bg-[#F7FAFA] p-3">
                <Text className="text-sm font-sans text-[#475C69]">
                  Agreement:{" "}
                  <Text className="font-sansSemibold text-[#10202D]">
                    {detail.title}
                  </Text>
                </Text>
                <Text className="text-sm font-sans text-[#475C69]">
                  Amount:{" "}
                  <Text className="font-sansSemibold text-[#10202D]">
                    {formatToken(
                      detail.amount_base_units,
                      detail.token_decimals,
                    )}{" "}
                    {tokenUnit}
                  </Text>
                </Text>
                <Text className="text-sm font-sans text-[#475C69]">
                  Asset: {shortAddress(detail.token_mint, 6)} ·{" "}
                  {detail.network}
                </Text>
                <Text className="text-sm font-sans text-[#475C69]">
                  Signing wallet:{" "}
                  <Text className="font-sansSemibold text-[#10202D]">
                    {myParticipant?.wallet_address
                      ? shortAddress(myParticipant.wallet_address, 6)
                      : "connected wallet"}
                  </Text>
                </Text>
              </View>
              <Text className="text-xs font-sans leading-4 text-[#667A86]">
                You'll approve this transaction in your wallet. Funds are held
                by the agreement's escrow account until release conditions are
                met.
              </Text>
              <View className="flex-row gap-2">
                <View className="flex-1">
                  <ActionButton
                    label="Approve & sign"
                    loading={busy === "escrow:fund"}
                    onPress={() => {
                      setShowFundReview(false);
                      void escrowAct("fund");
                    }}
                  />
                </View>
                <View className="flex-1">
                  <Pressable
                    onPress={() => setShowFundReview(false)}
                    disabled={busy != null}
                    className="min-h-[44px] items-center justify-center rounded-xl bg-[#EDF0F3] px-4"
                  >
                    <Text className="text-sm font-sansSemibold text-[#475C69]">
                      Cancel
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ) : null}
          {escrowState ? (
            <Text className="text-xs font-sans text-[#667A86]">
              {!escrowState.initialized
                ? "Escrow not initialized"
                : escrowState.released
                  ? "Payment released"
                  : escrowState.cancelled
                    ? "Escrow cancelled"
                    : escrowState.funded
                      ? "Escrow funded"
                      : "Escrow initialized — awaiting funding"}
            </Text>
          ) : null}
          {detail.my_role === "buyer" ? (
            <>
              {!escrowState || !escrowState.initialized ? (
                <ActionButton
                  label="Initialize escrow"
                  loading={busy === "escrow:initialize"}
                  onPress={() => escrowAct("initialize")}
                />
              ) : null}
              {!escrowState ||
              (escrowState.initialized &&
                !escrowState.funded &&
                !escrowState.released &&
                !escrowState.cancelled)
                ? !showFundReview && (
                    <ActionButton
                      label="Fund escrow"
                      loading={busy === "escrow:fund"}
                      onPress={() => setShowFundReview(true)}
                    />
                  )
                : null}
              {!escrowState || (escrowState.funded && !escrowState.released) ? (
                <ActionButton
                  label="Release payment"
                  loading={busy === "escrow:release"}
                  onPress={() => escrowAct("release")}
                />
              ) : null}
            </>
          ) : null}
          {!escrowState ||
          (escrowState.initialized &&
            !escrowState.released &&
            !escrowState.cancelled) ? (
            <ActionButton
              label="Cancel on-chain escrow"
              danger
              loading={busy === "escrow:cancel"}
              onPress={() => escrowAct("cancel")}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );

  return (
    <AgreementDetails
      title={detail.title}
      status={detail.status}
      currentUserName={displayName}
      totalAmountLabel={totalAmountLabel}
      deadlineLabel={deadlineLabel}
      parties={parties}
      milestones={milestones}
      actions={actions}
      shareUrl={undefined}
    />
  );
}
