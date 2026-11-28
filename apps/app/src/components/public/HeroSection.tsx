
import React, { useEffect } from "react";
import {
  ImageBackground,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { PublicLink } from "@/components/public/PublicLink";

const WIDE_BREAKPOINT = 900;

/** Fade + rise-in on mount, staggered via `delay`. */
function FadeInUp({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      delay,
      withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }),
    );
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ translateY: (1 - t.value) * 26 }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

export function HeroSection() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;
  // Match the artwork's 1920x900 aspect so `contain` fills the hero
  // edge-to-edge — no letterbox gap under the navbar on desktop.
  const heroHeight = isWide
    ? Math.max(Math.round((width * 900) / 1920), 640)
    : 560;

  const scalePrimary = useSharedValue(1);
  const scaleSecondary = useSharedValue(1);
  const primaryStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scalePrimary.value }],
  }));
  const secondaryStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleSecondary.value }],
  }));

  return (
    <View className="w-full">

      {/* LANDSCAPE BACKGROUND */}
      <ImageBackground
        source={require("../../public/trustlink-hero-background-landscape.png")}
        resizeMode={isWide ? "contain" : "cover"}
        style={{
          width: "100%",
          height: heroHeight,
          backgroundColor: "#FBFAF7",
        }}
      >
        {/* HERO CONTENT */}
        <View
          className="w-full max-w-[1280px] self-center px-6"
          style={{
            paddingTop: isWide ? 100 : 48,
            paddingBottom: isWide ? 50 : 48,
            minHeight: heroHeight,
            justifyContent: "center",
          }}
        >
          <View
            className={isWide
              ? "flex-row items-center"
              : "flex-col"
            }
          >
            {/* LEFT SIDE: REAL TEXT */}
            <View
              className={isWide ? "w-[48%] z-10" : "w-full"}
            >
              <FadeInUp>
              <Text
                className="font-display text-[#102B32]"
                style={{
                  fontSize: isWide ? 66 : 46,
                  lineHeight: isWide ? 65 : 48,
                  fontWeight: "400",
                  letterSpacing: -1.8,
                }}
              >
                Make every deal{"\n"}
                a deal you can{"\n"}
                <Text
                  className="font-displayItalic"
                  style={{ color: "#0C8278" }}
                >
                  trust.
                </Text>
              </Text>
              </FadeInUp>

              <FadeInUp delay={140}>
              <View
                style={{
                  width: 105,
                  height: 3,
                  backgroundColor: "#0C8278",
                  borderRadius: 10,
                  marginTop: 9,
                  marginLeft: 3,
                  transform: [{ rotate: "-4deg" }],
                }}
              />
              </FadeInUp>

              <FadeInUp delay={260}>
              <Text
                className="text-[#263F49]"
                style={{
                  fontSize: 16,
                  lineHeight: 25,
                  marginTop: 18,
                  maxWidth: 460,
                }}
              >
                Research counterparties, agree on clear terms,
                and protect payments with milestone-based
                escrow — all in one place.
              </Text>
              </FadeInUp>

              {/* ACTION BUTTONS */}
              <FadeInUp delay={380}>
              <View
                className={isWide
                  ? "flex-row items-center gap-4 mt-7"
                  : "flex-col gap-3 mt-7"
                }
              >
                <Animated.View style={primaryStyle}>
                <PublicLink
                  href="/login"
                  onHoverIn={() => {
                    scalePrimary.value = withTiming(1.06, { duration: 150 });
                  }}
                  onHoverOut={() => {
                    scalePrimary.value = withTiming(1, { duration: 150 });
                  }}
                  className="flex-row items-center justify-center gap-2 bg-[#063F40] px-6 py-3 rounded-full"
                >
                  <Text className="text-[13px] font-sansSemibold text-white">
                    Get started
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={15}
                    color="#FFFFFF"
                  />
                </PublicLink>
                </Animated.View>

                <Animated.View style={secondaryStyle}>
                <PublicLink
                  href="/#how-it-works"
                  onHoverIn={() => {
                    scaleSecondary.value = withTiming(1.06, { duration: 150 });
                  }}
                  onHoverOut={() => {
                    scaleSecondary.value = withTiming(1, { duration: 150 });
                  }}
                  className="flex-row items-center justify-center gap-2 border border-[#A9BCB8] bg-white/60 px-5 py-3 rounded-full"
                >
                  <Ionicons
                    name="play-circle"
                    size={19}
                    color="#075452"
                  />
                  <Text className="text-[13px] font-sansSemibold text-[#102B32]">
                    See how it works
                  </Text>
                </PublicLink>
                </Animated.View>
              </View>
              </FadeInUp>
            </View>

            {/* RIGHT SIDE IS INTENTIONALLY EMPTY.
                The shield and agreement are already in
                the background artwork. */}
            {isWide && <View className="flex-1" />}
          </View>
        </View>
      </ImageBackground>

      {/* BENEFITS STRIP */}
      <HeroBenefitsBar isWide={isWide} />

    </View>
  );
}

function HeroBenefitsBar({
  isWide,
}: {
  isWide: boolean;
}) {
  const benefits = [
    {
      icon: "shield-checkmark" as const,
      label: "Know who you're dealing with",
    },
    {
      icon: "document-text" as const,
      label: "Agree on clear terms",
    },
    {
      icon: "lock-closed" as const,
      label: "Keep payments protected",
    },
  ];

  return (
    <View className="w-full bg-white border-t border-b flex justify-center item-center border-[#E4E5DF]">
      <View
        className={`w-full max-w-[1280px] self-center px-6 ${
          isWide
            ? "flex-row items-center justify-between pb-4"
            : "flex-col gap-5 pb-4"
        }`}
      >
        {benefits.map((benefit, index) => (
          <View
            key={benefit.label}
            className="flex-row items-center justify-center gap-3 flex-1 p-4"
          >
            <Ionicons
              name={benefit.icon}
              size={23}
              color="#08766F"
            />

            <Text className="text-[13px] font-sansMedium text-[#263F49]">
              {benefit.label}
            </Text>

            {isWide && index !== benefits.length - 1 && (
              <View className="absolute right-0 h-6 w-px bg-[#C9D1CD]" />
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
