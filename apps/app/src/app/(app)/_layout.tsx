import { Redirect, Slot, usePathname } from "expo-router";
import { ActivityIndicator, useWindowDimensions, View } from "react-native";

import { Sidebar } from "@/components/Sidebar";
import { TabBar } from "@/components/TabBar";
import { TopBar } from "@/components/TopBar";
import { useAuth } from "@/lib/auth";
import { SIDEBAR_ITEMS } from "@/lib/nav";
import { colors } from "@/theme/tokens";

const WIDE_BREAKPOINT = 768;

/**
 * Adaptive app shell: sidebar + top bar on wide screens,
 * top bar + bottom tabs on narrow screens — one codebase (docs/03 §5).
 * Unauthenticated users are redirected to /login.
 */
export default function AppLayout() {
  const { user, loading } = useAuth();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isWide = width >= WIDE_BREAKPOINT;

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas }}>
        <ActivityIndicator color={colors.brand[700]} />
      </View>
    );
  }
  if (!user) return <Redirect href="/login" />;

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
