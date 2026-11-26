import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { Button, Card, Screen } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors, radius, spacing, typography } from "@/theme/tokens";

/**
 * Wallet sign-in. Uses the on-device dev wallet until a real wallet
 * adapter (Pollar / Wallet Standard) is integrated — the challenge /
 * sign / verify flow is identical either way.
 */
export default function LoginScreen() {
  const { login, walletAddress } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onLogin = async () => {
    setBusy(true);
    setError(null);
    try {
      await login();
      router.replace("/");
    } catch (e) {
      setError(
        e instanceof ApiError
          ? `${e.code}: ${e.message}`
          : e instanceof Error
            ? e.message
            : "sign-in failed",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen style={styles.screen}>
      <View style={styles.hero}>
        <View style={styles.logoMark}>
          <Text style={styles.logoText}>TL</Text>
        </View>
        <Text style={styles.title}>TrustLink</Text>
        <Text style={styles.tagline}>
          Escrow that protects both sides of every deal.
        </Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Sign in with your wallet</Text>
        <Text style={styles.cardDesc}>
          We will ask your wallet to sign a one-time challenge. No seed
          phrase or private key ever leaves your device.
        </Text>
        {walletAddress ? (
          <Text style={styles.address} numberOfLines={1}>
            {walletAddress}
          </Text>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          label={busy ? "Waiting for signature…" : "Sign in"}
          onPress={onLogin}
          loading={busy}
        />
        <Text style={styles.note}>
          Dev build: uses an on-device software wallet. A real wallet
          adapter lands with the wallet-integration task.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[6],
  },
  hero: {
    alignItems: "center",
    marginBottom: spacing[8],
    gap: spacing[2],
  },
  logoMark: {
    width: 64,
    height: 64,
    borderRadius: radius.card,
    backgroundColor: colors.brand[700],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[2],
  },
  logoText: {
    ...typography.sectionTitle,
    color: colors.surface,
  },
  title: {
    ...typography.display,
    color: colors.textPrimary,
  },
  tagline: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    maxWidth: 360,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    gap: spacing[3],
  },
  cardTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
  cardDesc: {
    ...typography.body,
    color: colors.textSecondary,
  },
  address: {
    ...typography.meta,
    color: colors.textSecondary,
    fontFamily: "monospace" as never,
  },
  error: {
    ...typography.meta,
    color: colors.danger,
  },
  note: {
    ...typography.meta,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
