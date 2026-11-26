import { useCallback, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { Link, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { Badge, Button, Card, EmptyState, Screen } from "@/components/ui";
import { agreementsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatToken } from "@/lib/format";
import type { AgreementSummary } from "@/lib/types";
import { colors, radius, spacing, typography } from "@/theme/tokens";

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

export default function AgreementsScreen() {
  const { token } = useAuth();
  const [items, setItems] = useState<AgreementSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setItems(await agreementsApi.list(token));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed to load agreements");
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.pageTitle}>Agreements</Text>
          <Text style={styles.pageDesc}>
            Escrow agreements you created or were invited to.
          </Text>
        </View>
        <Button label="New" onPress={() => router.push("/agreement/new")} />
      </View>

      {error ? (
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Button label="Retry" variant="secondary" onPress={load} />
        </Card>
      ) : null}

      {items === null && !error ? (
        <Text style={styles.loading}>Loading…</Text>
      ) : null}

      {items?.length === 0 ? (
        <EmptyState
          title="No agreements yet"
          description="Create your first agreement to define scope, payment, and milestones before funds move."
          actionLabel="Create agreement"
          onAction={() => router.push("/agreement/new")}
        />
      ) : null}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {items?.map((a) => (
          <Link key={a.id} href={`/agreement/${a.id}`} asChild>
            <Pressable style={({ pressed }) => [pressed && { opacity: 0.7 }]}>
              <Card style={styles.row}>
                <View style={styles.rowTop}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {a.title}
                  </Text>
                  <Badge
                    label={STATUS_LABEL[a.status] ?? a.status}
                    tone={STATUS_TONE[a.status] ?? "neutral"}
                  />
                </View>
                <View style={styles.rowMeta}>
                  <Text style={styles.meta}>
                    {formatToken(a.amount_base_units, a.token_decimals)} tokens
                  </Text>
                  <Text style={styles.meta}>
                    You are {a.my_role}
                  </Text>
                </View>
                <View style={styles.rowFoot}>
                  <Text style={styles.meta} numberOfLines={1}>
                    {a.token_mint.slice(0, 4)}…{a.token_mint.slice(-4)} ·{" "}
                    {a.network}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.textSecondary}
                  />
                </View>
              </Card>
            </Pressable>
          </Link>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[4],
    marginBottom: spacing[4],
  },
  pageTitle: {
    ...typography.pageTitle,
    color: colors.textPrimary,
  },
  pageDesc: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing[1],
  },
  loading: {
    ...typography.body,
    color: colors.textSecondary,
    padding: spacing[4],
  },
  errorCard: {
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  errorText: {
    ...typography.body,
    color: colors.danger,
  },
  list: {
    gap: spacing[3],
    paddingBottom: spacing[8],
  },
  row: {
    gap: spacing[2],
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[3],
  },
  rowTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  rowMeta: {
    flexDirection: "row",
    gap: spacing[4],
  },
  rowFoot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  meta: {
    ...typography.meta,
    color: colors.textSecondary,
  },
});
