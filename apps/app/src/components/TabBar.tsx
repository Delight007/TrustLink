import { Link, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TAB_ITEMS } from "@/lib/nav";
import { colors } from "@/theme/tokens";

/** Mobile bottom tab bar — docs/03 §5. */
export function TabBar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-row bg-surface border-t border-border pt-2"
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
    >
      {TAB_ITEMS.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href as never} asChild>
            <Pressable
              className="flex-1 items-center justify-center gap-0.5 min-h-12 py-1"
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <Ionicons
                name={item.icon as never}
                size={22}
                color={active ? colors.brand[600] : colors.textSecondary}
              />
              <Text
                className={`text-meta ${
                  active ? "text-brand-600 font-sansSemibold" : "text-textSecondary"
                }`}
              >
                {item.label}
              </Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}
