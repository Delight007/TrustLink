import { Slot, usePathname } from "expo-router";
import { useWindowDimensions, View } from "react-native";

import { Sidebar } from "@/components/Sidebar";
import { TabBar } from "@/components/TabBar";
import { TopBar } from "@/components/TopBar";
import { SIDEBAR_ITEMS } from "@/lib/nav";
import { colors } from "@/theme/tokens";

const WIDE_BREAKPOINT = 768;

/**
 * Adaptive app shell: sidebar + top bar on wide screens,
 * top bar + bottom tabs on narrow screens — one codebase (docs/03 §5).
 */
export default function AppLayout() {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isWide = width >= WIDE_BREAKPOINT;

  const title =
    SIDEBAR_ITEMS.find((i) =>
      i.href === "/" ? pathname === "/" : pathname.startsWith(i.href),
    )?.label ?? "TrustLink";

  if (isWide) {
    return (
      <View style={{ flex: 1, flexDirection: "row", backgroundColor: colors.canvas }}>
        <Sidebar />
        <View style={{ flex: 1 }}>
          <TopBar title={title} />
          <Slot />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <TopBar title={title} />
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
      <TabBar />
    </View>
  );
}
