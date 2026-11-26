import { StyleSheet, Text, View } from "react-native";

import { Badge } from "@/components/ui";
import { colors, spacing, typography } from "@/theme/tokens";

/** Shared top bar: page context + network indicator (docs/03 §5). */
export function TopBar({ title }: { title: string }) {
  return (
    <View style={styles.bar}>
      <Text style={styles.title}>{title}</Text>
      <Badge label="Devnet" tone="info" />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[4],
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    minHeight: 56,
  },
  title: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
  },
});
