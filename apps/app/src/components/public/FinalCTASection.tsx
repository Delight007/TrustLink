
import {
  Linking,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { PublicLink } from "@/components/public/PublicLink";

const WIDE_BREAKPOINT = 768;

const ANDROID_BUILD_URL =
  "https://expo.dev/accounts/ganalevi007/projects/trustlink/builds/84b9e520-b407-41ce-81ab-940caa177d9f";

export function FinalCTASection() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;

  return (
    <View
      nativeID="get-started"
      className="w-full bg-white px-5 py-16"
    >
      <View className="w-full max-w-[1280px] self-center">

        {/* CTA CONTAINER */}
        <View
          className="bg-[#073F40] rounded-[30px] overflow-hidden items-center"
          style={{
            paddingHorizontal: isWide ? 70 : 24,
            paddingVertical: isWide ? 76 : 55,
          }}
        >

          {/* DECORATIVE BACKGROUND ELEMENTS */}
          <View
            pointerEvents="none"
            className="absolute rounded-full border border-[#28645C]"
            style={{
              width: 380,
              height: 380,
              top: -230,
              right: -100,
              opacity: 0.5,
            }}
          />

          <View
            pointerEvents="none"
            className="absolute rounded-full border border-[#28645C]"
            style={{
              width: 300,
              height: 300,
              bottom: -210,
              left: -100,
              opacity: 0.5,
            }}
          />

          {/* EYEBROW */}
          <View className="flex-row items-center gap-2">
            <Ionicons
              name="shield-checkmark-outline"
              size={17}
              color="#A9DFD1"
            />

            <Text className="text-[#A9DFD1] text-[10px] font-sansSemibold tracking-[2px]">
              YOUR NEXT DEAL STARTS HERE
            </Text>
          </View>

          {/* MAIN HEADING */}
          <Text
            className="font-display text-white text-center mt-7"
            style={{
              fontSize: isWide ? 48 : 35,
              lineHeight: isWide ? 58 : 43,
              maxWidth: 760,
            }}
          >
            Make your next deal a{"\n"}
            <Text className="font-displayItalic text-[#A9DFD1]">
              more confident one.
            </Text>
          </Text>

          {/* DESCRIPTION */}
          <Text
            className="text-[#C5DAD4] text-center mt-5"
            style={{
              fontSize: 15,
              lineHeight: 25,
              maxWidth: 530,
            }}
          >
            Research who you&apos;re dealing with. Agree on clear
            terms. Keep payments tied to the work. Bring
            everything together with TrustLink.
          </Text>

          {/* ACTION BUTTONS */}
          <View
            className={
              isWide
                ? "flex-row items-center gap-4 mt-9"
                : "w-full gap-3 mt-9"
            }
          >
            <PublicLink
              href="/login"
              className="flex-row items-center justify-center gap-3 bg-[#B9E8D5] px-7 py-4 rounded-full"
            >
              <Text className="text-[#073F40] text-[13px] font-sansSemibold">
                Launch TrustLink
              </Text>

              <Ionicons
                name="arrow-forward"
                size={16}
                color="#073F40"
              />
            </PublicLink>

            <Pressable
              onPress={() => void Linking.openURL(ANDROID_BUILD_URL)}
              accessibilityRole="link"
              accessibilityLabel="Download the TrustLink Android app"
              className="flex-row items-center justify-center gap-2 border border-[#54847A] px-7 py-4 rounded-full"
            >
              <Ionicons
                name="phone-portrait-outline"
                size={18}
                color="#FFFFFF"
              />

              <Text className="text-white text-[13px] font-sansSemibold">
                Get the app
              </Text>
            </Pressable>

            <PublicLink
              href="/#how-it-works"
              className="flex-row items-center justify-center gap-2 border border-[#54847A] px-7 py-4 rounded-full"
            >
              <Ionicons
                name="play-circle-outline"
                size={18}
                color="#FFFFFF"
              />

              <Text className="text-white text-[13px] font-sansSemibold">
                See how it works
              </Text>
            </PublicLink>
          </View>

          {/* BOTTOM DIVIDER */}
          <View className="w-full h-px bg-[#28645C] mt-12 mb-6" />

          {/* BOTTOM TRUST MESSAGE */}
          <View
            className={
              isWide
                ? "flex-row items-center justify-center gap-3"
                : "items-center gap-3"
            }
          >
            <Ionicons
              name="wallet-outline"
              size={18}
              color="#A9DFD1"
            />

            <Text className="text-[#C5DAD4] text-[11px] text-center">
              Your wallet. Your agreements. Your decisions.
            </Text>
          </View>

        </View>
      </View>
    </View>
  );
}
