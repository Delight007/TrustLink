
import { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DesktopNavigation } from "@/components/public/DesktopNavigation";
import { MobileNavigation } from "@/components/public/MobileNavigation";
import { PublicLink } from "@/components/public/PublicLink";
import { colors } from "@/theme/tokens";

const WIDE_BREAKPOINT = 960;

/**
 * Public website header.
 * Contains the TrustLink brand, desktop navigation,
 * mobile navigation and authentication actions.
 */
export function PublicHeader() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;
  const insets = useSafeAreaInsets();

  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu when switching to desktop width.
  useEffect(() => {
    if (isWide) {
      setMenuOpen(false);
    }
  }, [isWide]);

  return (
    <View
      className="w-full border-b border-[#E8E7E1]"
      style={
        {
          paddingTop: insets.top,
          backgroundColor: "rgba(255,255,255,0.82)",
          backdropFilter: "blur(14px)",
        } as object
      }
    >
      <View className="w-full max-w-[1440px] mx-auto h-[68px] px-6 lg:px-9 flex-row items-center justify-between">

        {/* BRAND */}
        <PublicLink
          href="/"
          className="flex-row items-center gap-2.5"
          accessibilityLabel="TrustLink home"
        >
          <Image
            source={require("../../public/TrustLink Teal Shield Logo.png")}
            style={{ height: 38, width: 114 }}
            resizeMode="contain"
          />

        </PublicLink>

        {/* DESKTOP NAVIGATION */}
        {isWide ? (
          <>
            <View className="flex-1 items-center">
              <DesktopNavigation />
            </View>

            {/* AUTH ACTIONS */}
            <View className="flex-row items-center gap-6">

              <PublicLink
                href="/login"
                className="px-2 py-2"
              >
                <Text className="text-[13px] font-sansMedium text-[#172E35]">
                  Sign in
                </Text>
              </PublicLink>

              <PublicLink
                href="/login"
                className="flex-row items-center gap-2 bg-[#063F40] px-5 py-[11px] rounded-full"
              >
                <Text className="text-[13px] font-sansSemibold text-white">
                  Launch app
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={15}
                  color="#FFFFFF"
                />
              </PublicLink>

            </View>
          </>
        ) : (
          /* MOBILE MENU BUTTON */
          <Pressable
            onPress={() => setMenuOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
            accessibilityState={{ expanded: menuOpen }}
            className="p-2"
          >
            <Ionicons
              name="menu-outline"
              size={27}
              color={colors.textPrimary}
            />
          </Pressable>
        )}

        {/* MOBILE NAVIGATION */}
        {!isWide && (
          <MobileNavigation
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
          />
        )}

      </View>
    </View>
  );
}
