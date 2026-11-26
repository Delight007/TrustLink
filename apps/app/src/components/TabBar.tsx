import { Link, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TAB_ITEMS } from "@/lib/nav";
import { colors, spacing, typography } from "@/theme/tokens";

/** Mobile bottom tab bar — docs/03 §5. */
export function TabBar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing[2]) }]}>
      {TAB_ITEMS.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href as never} asChild>
            <Pressable
              style={styles.item}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <Ionicons
                name={item.icon as never}
                size={22}
                color={active ? colors.brand[600] : colors.textSecondary}
              />
              <Text style={[styles.label, active && styles.labelActive]}>
                {item.label}
              </Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: spacing[2],
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    minHeight: 48,
    paddingVertical: spacing[1],
  },
  label: {
    ...typography.meta,
    color: colors.textSecondary,
  },
  labelActive: {
    color: colors.brand[600],
    fontWeight: "600",
  },
});
