import { Redirect, Slot, usePathname } from "expo-router";
import { useWindowDimensions, View } from "react-native";

import { AnimatedSplash } from "@/components/AnimatedSplash";
import { MobileBar, Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import { isProfileComplete, useAuth } from "@/lib/auth";

const logoSource = require("../../public/TrustLink Teal Shield Logo (1).png");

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
    return <AnimatedSplash />;
  }
  if (!user) {
    return (
      <Redirect
        href={{ pathname: "/login", params: { next: pathname } }}
      />
    );
  }
  if (!isProfileComplete(user) && pathname !== "/onboarding") {
    return (
      <Redirect
        href={{
          pathname: "/onboarding",
          params: { required: "1", next: pathname },
        }}
      />
    );
  }

  if (isWide) {
    return (
      <View className="flex-1 flex-row bg-white">
        <Sidebar logoSource={logoSource} />
        <View className="flex-1">
          <Slot />
        </View>
      </View>
    );
  }

  const isResearch = pathname.startsWith("/research");

  return (
    <View className="flex-1 bg-white">
      <TopBar />
      <View className={`flex-1 ${isResearch ? "" : "pb-28"}`}>
        <Slot />
      </View>
      <MobileBar />
    </View>
  );
}
