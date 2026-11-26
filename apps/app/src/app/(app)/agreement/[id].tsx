import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { Badge, Button, Card, DetailRow, Screen } from "@/components/ui";
import { agreementsApi, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatToken, shortAddress } from "@/lib/format";
import type { AgreementDetail } from "@/lib/types";
import { colors, spacing, typography } from "@/theme/tokens";

const STATUS_TONE: Record<string, "neutral" | "success" | "warning" | "danger" | "info"> = {
  draft: "neutral",
  pending_acceptance: "warning",
  active: "info",
  completed: "success",
  cancelled: "neutral",
  disputed: "danger",
};

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  pending_acceptance: "Awaiting acceptance",
  active: "Active",
  completed: "Completed",
  cancelled: "Cancelled",
  disputed: "Disputed",
};

const ROLE_LABEL = { buyer: "Buyer", seller: "Seller" } as const;

export default function AgreementDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token, user } = useAuth();
  const [detail, setDetail] = useState<AgreementDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token || !id) return;
    try {
      setDetail(await agreementsApi.get(token, id));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? `${e.code}: ${e.message}` : "failed to load");
    }
  }, [token, id]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (kind: "accept" | "decline" | "cancel") => {
    if (!token || !id) return;
    setBusy(kind);
    setActionError(null);
    try {
      if (kind === "accept") {
        setDetail(await agreementsApi.accept(token, id));
      } else if (kind === "decline") {
        await agreementsApi.decline(token, id);
        await load();
      } else {
        await agreementsApi.cancel(token, id);
        await load();
      }
    } catch (e) {
      setActionError(e instanceof ApiError ? `${e.code}: ${e.message}` : "action failed");
    } finally {
      setBusy(null);
    }
  };

  if (error) {
    return (
      <Screen>
        <Card>
          <Text style={styles.error}>{error}</Text>
          <Button label="Back" variant="secondary" onPress={() => router.back()} />
        </Card>
      </Screen>
    );
  }
  if (!detail) {
    return (
      <Screen>
        <Text style={styles.loading}>Loading…</Text>
      </Screen>
    );
  }

  const myParticipant = detail.participants.find((p) => p.is_me);
  const iAmCreator = user != null && detail.creator_id === user.id;
  const canAccept =
    detail.status === "pending_acceptance" &&
    myParticipant?.invitation_status === "invited";
  const canDecline = canAccept;
  const canCancel = detail.status === "pending_acceptance" && iAmCreator;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.head}>
          <Text style={styles.title}>{detail.title}</Text>
          <Badge
            label={STATUS_LABEL[detail.status] ?? detail.status}
            tone={STATUS_TONE[detail.status] ?? "neutral"}
          />
        </View>
        {detail.description ? (
          <Text style={styles.desc}>{detail.description}</Text>
        ) : null}

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Terms</Text>
          <DetailRow label="Your role" value={ROLE_LABEL[detail.my_role]} />
          <DetailRow
            label="Amount"
            value={`${formatToken(detail.amount_base_units, detail.token_decimals)} tokens`}
          />
          <DetailRow label="Token mint" value={shortAddress(detail.token_mint, 6)} />
          <DetailRow label="Network" value={detail.network} />
          <DetailRow label="Terms version" value={`v${detail.terms_version}`} />
          <DetailRow label="Terms hash" value={shortAddress(detail.terms_hash, 8)} />
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Participants</Text>
          {detail.participants.map((p) => (
            <DetailRow
              key={p.user_id}
              label={`${ROLE_LABEL[p.role]}${p.is_me ? " (you)" : ""}`}
              value={`${shortAddress(p.wallet_address ?? p.user_id, 6)} · ${p.invitation_status}`}
            />
          ))}
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Milestones</Text>
          {detail.milestones.map((m) => (
            <View key={m.id} style={styles.milestone}>
              <View style={{ flex: 1 }}>
                <Text style={styles.milestoneTitle}>
                  {m.position}. {m.title}
                </Text>
                {m.description ? (
                  <Text style={styles.milestoneDesc}>{m.description}</Text>
                ) : null}
                {m.deadline ? (
                  <Text style={styles.meta}>
                    Due {new Date(m.deadline).toLocaleDateString()}
                  </Text>
                ) : null}
              </View>
              <View style={{ alignItems: "flex-end", gap: spacing[1] }}>
                <Text style={styles.milestoneAmount}>
                  {formatToken(m.amount_base_units, detail.token_decimals)}
                </Text>
                <Badge label={m.status} tone="neutral" />
              </View>
            </View>
          ))}
        </Card>

        {actionError ? <Text style={styles.error}>{actionError}</Text> : null}

        <View style={styles.actions}>
          {canAccept ? (
            <Button
              label="Accept agreement"
              loading={busy === "accept"}
              onPress={() => act("accept")}
            />
          ) : null}
          {canDecline ? (
            <Button
              label="Decline"
              variant="secondary"
              loading={busy === "decline"}
              onPress={() => act("decline")}
            />
          ) : null}
          {canCancel ? (
            <Button
              label="Cancel agreement"
              variant="danger"
              loading={busy === "cancel"}
              onPress={() => act("cancel")}
            />
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing[4],
    paddingBottom: spacing[10],
  },
  head: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing[3],
  },
  title: {
    ...typography.pageTitle,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  desc: {
    ...typography.body,
    color: colors.textSecondary,
  },
  section: {
    gap: 0,
  },
  sectionTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary,
    marginBottom: spacing[2],
  },
  milestone: {
    flexDirection: "row",
    gap: spacing[3],
    paddingVertical: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  milestoneTitle: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: "600",
  },
  milestoneDesc: {
    ...typography.meta,
    color: colors.textSecondary,
    marginTop: spacing[1],
  },
  milestoneAmount: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: "700",
  },
  meta: {
    ...typography.meta,
    color: colors.textSecondary,
    marginTop: spacing[1],
  },
  actions: {
    gap: spacing[3],
    marginTop: spacing[2],
  },
  loading: {
    ...typography.body,
    color: colors.textSecondary,
    padding: spacing[4],
  },
  error: {
    ...typography.body,
    color: colors.danger,
  },
});
