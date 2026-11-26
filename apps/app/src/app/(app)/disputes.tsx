import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Card, Screen } from "@/components/ui";
import { colors, spacing, typography } from "@/theme/tokens";

export default function DisputesScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Disputes</Text>
      <Text style={styles.desc}>
        Neutral workspace for disagreement: terms, timeline, claims, and
        evidence — with AI summaries that never act as a verdict.
      </Text>
      <Card style={styles.card}>
        <Text style={styles.cardTitle}>No open disputes</Text>
        <Text style={styles.cardMeta}>
          Disputes can be opened from an active agreement.{" "}
          <Link href="/agreements" style={styles.link}>
            View agreements
          </Link>
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.pageTitle,
    color: colors.textPrimary,
  },
  desc: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing[1],
    marginBottom: spacing[6],
    maxWidth: 560,
  },
  card: {
    maxWidth: 560,
  },
  cardTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
  cardMeta: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing[2],
  },
  link: {
    color: colors.brand[600],
    fontWeight: "600",
  },
});
