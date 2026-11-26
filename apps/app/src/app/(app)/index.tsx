import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Badge, Card, EmptyState, Screen } from "@/components/ui";
import { checkApiHealth, type HealthStatus } from "@/lib/api";
import { colors, spacing, typography } from "@/theme/tokens";

export default function OverviewScreen() {
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    checkApiHealth()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Overview</Text>
          <Text style={styles.desc}>
            Your next step: check a counterparty before you agree or pay.
          </Text>
        </View>
        <Badge label="Devnet" tone="info" />
      </View>

      <View style={styles.grid}>
        <Card style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Active agreements</Text>
          <Text style={styles.cardValue}>0</Text>
          <Text style={styles.cardMeta}>None yet</Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Action required</Text>
          <Text style={styles.cardValue}>—</Text>
          <Text style={styles.cardMeta}>Nothing pending</Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Escrow status</Text>
          <Text style={styles.cardValue}>—</Text>
          <Text style={styles.cardMeta}>No escrow yet</Text>
        </Card>
      </View>

      <Card>
        <Text style={styles.cardTitle}>API status</Text>
        <Text style={styles.cardMeta}>
          {health
            ? `${health.service}: ${health.status}`
            : "API unreachable — start services/api to connect"}
        </Text>
      </Card>

      <EmptyState
        title="No activity yet"
        description="When you create or join an agreement, your timeline and next actions will appear here."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: spacing[6],
    gap: spacing[4],
  },
  title: {
    ...typography.pageTitle,
    color: colors.textPrimary,
  },
  desc: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing[1],
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[4],
    marginBottom: spacing[6],
  },
  summaryCard: {
    flexGrow: 1,
    flexBasis: 200,
    minWidth: 180,
  },
  cardTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
  cardValue: {
    ...typography.display,
    color: colors.brand[700],
    marginTop: spacing[2],
  },
  cardMeta: {
    ...typography.meta,
    color: colors.textSecondary,
    marginTop: spacing[1],
  },
});
