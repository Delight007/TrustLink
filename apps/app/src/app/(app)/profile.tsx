import { Link, router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Badge, Button, Card, DetailRow, Screen } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { shortAddress } from "@/lib/format";
import { colors, spacing, typography } from "@/theme/tokens";

export default function ProfileScreen() {
  const { user, walletAddress, logout } = useAuth();
  const wallet = user?.wallets[0] ?? null;

  return (
    <Screen>
      <Text style={styles.title}>Trust profile</Text>
      <Text style={styles.desc}>
        Your wallet identity on TrustLink. Wallet verification is not legal
        identity verification.
      </Text>

      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.cardTitle}>
            {wallet?.address ?? walletAddress ?? "No wallet"}
          </Text>
          <Badge label="Verified" tone="success" />
        </View>
        <View style={styles.rows}>
          <DetailRow
            label="Address"
            value={shortAddress(wallet?.address ?? walletAddress ?? "—", 8)}
          />
          <DetailRow label="Network" value={wallet?.network ?? "devnet"} />
          <DetailRow label="User ID" value={shortAddress(user?.id ?? "—", 8)} />
        </View>
      </Card>

      <Card style={styles.card}>
        <Link href="/settings" style={styles.link}>
          Settings →
        </Link>
      </Card>

      <Button
        label="Sign out"
        variant="secondary"
        onPress={async () => {
          await logout();
          router.replace("/login");
        }}
      />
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
    gap: spacing[2],
  },
  rows: {
    marginTop: spacing[2],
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
    flexShrink: 1,
  },
  link: {
    ...typography.button,
    color: colors.brand[600],
  },
});
