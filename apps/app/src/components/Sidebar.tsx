import { Link, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { SIDEBAR_ITEMS } from "@/lib/nav";
import { colors, spacing, typography } from "@/theme/tokens";

/** Desktop sidebar — docs/03 §5 (~248px, brand dark). */
export function Sidebar() {
  const pathname = usePathname();

  return (
    <View style={styles.sidebar}>
      <View style={styles.brandRow}>
        <View style={styles.brandMark}>
          <Ionicons name="link" size={18} color={colors.surface} />
        </View>
        <Text style={styles.brandName}>TrustLink</Text>
      </View>

      <View style={styles.nav}>
        {SIDEBAR_ITEMS.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href as never} asChild>
              <Pressable
                style={[styles.item, active && styles.itemActive]}
                accessibilityRole="link"
                accessibilityState={{ selected: active }}
              >
                <Ionicons
                  name={item.icon as never}
                  size={18}
                  color={active ? colors.brand[100] : colors.textSecondary}
                />
                <Text style={[styles.itemLabel, active && styles.itemLabelActive]}>
                  {item.label}
                </Text>
              </Pressable>
            </Link>
          );
        })}
      </View>

      <Text style={styles.networkTag}>Solana · Devnet</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 248,
    backgroundColor: colors.brand[950],
    paddingVertical: spacing[6],
    paddingHorizontal: spacing[4],
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[2],
    marginBottom: spacing[8],
  },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.brand[700],
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    ...typography.sectionTitle,
    color: colors.surface,
  },
  nav: {
    gap: spacing[1],
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[3],
    borderRadius: 10,
    minHeight: 44,
  },
  itemActive: {
    backgroundColor: colors.brand[800],
  },
  itemLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  itemLabelActive: {
    color: colors.brand[100],
    fontWeight: "600",
  },
  networkTag: {
    ...typography.meta,
    color: colors.textSecondary,
    marginTop: "auto",
    paddingHorizontal: spacing[2],
  },
});
