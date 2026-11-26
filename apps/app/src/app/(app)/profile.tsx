import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Badge, Card, Screen } from "@/components/ui";
import { colors, spacing, typography } from "@/theme/tokens";

export default function ProfileScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Trust profile</Text>
      <Text style={styles.desc}>
        Your public-facing profile: wallet, completed transactions, and
        reviews. Wallet verification is not legal identity verification.
      </Text>

      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.cardTitle}>Not connected</Text>
          <Badge label="No wallet" tone="neutral" />
        </View>
        <Text style={styles.cardMeta}>
          Connect a wallet to establish your profile and sign agreements.
        </Text>
      </Card>

      <Card style={styles.card}>
        <Link href="/settings" style={styles.link}>
          Settings →
        </Link>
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
    marginBottom: spacing[4],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[3],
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
    ...typography.button,
    color: colors.brand[600],
  },
});
