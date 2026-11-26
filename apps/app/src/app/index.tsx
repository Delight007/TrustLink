import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { checkApiHealth, type HealthStatus } from "@/lib/api";
import { colors, spacing, typography } from "@/theme/tokens";

export default function HomeScreen() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  useEffect(() => {
    checkApiHealth()
      .then(setHealth)
      .catch((e: unknown) =>
        setHealthError(e instanceof Error ? e.message : "API unreachable"),
      );
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TrustLink</Text>
      <Text style={styles.tagline}>
        Know who you deal with. Agree with confidence. Transact securely.
      </Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>API status</Text>
        {health ? (
          <Text style={styles.meta}>
            {health.service}: {health.status}
          </Text>
        ) : healthError ? (
          <Text style={styles.meta}>API unreachable — {healthError}</Text>
        ) : (
          <Text style={styles.meta}>Checking…</Text>
        )}
      </View>
      <Text style={styles.meta}>
        Foundation scaffold — features arrive in upcoming milestones.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[6],
    backgroundColor: colors.canvas,
  },
  title: {
    ...typography.display,
    color: colors.brand[800],
  },
  tagline: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing[2],
    marginBottom: spacing[8],
    maxWidth: 420,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: spacing[4],
    minWidth: 280,
  },
  cardTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary,
    marginBottom: spacing[1],
  },
  meta: {
    ...typography.meta,
    color: colors.textSecondary,
  },
});
