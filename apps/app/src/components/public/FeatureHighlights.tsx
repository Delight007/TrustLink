
import { Text, useWindowDimensions, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { PublicLink } from "@/components/public/PublicLink";

const WIDE_BREAKPOINT = 900;

export function FeatureHighlights() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;

  return (
    <View className="w-full bg-white">
      <View className="w-full max-w-[1280px] self-center px-6 py-20">

        {/* SECTION INTRO */}
        <View className="items-center mb-12">
          <Text className="text-[#08766F] text-[11px] font-sansSemibold tracking-[2px]">
            BUILT AROUND TRUST
          </Text>

          <Text
            className="font-display text-[#102B32] text-center mt-3"
            style={{
              fontSize: isWide ? 43 : 34,
              lineHeight: isWide ? 51 : 41,
            }}
          >
            Everything your deal{"\n"}
            <Text className="font-displayItalic text-[#0C8278]">
              needs.
            </Text>
          </Text>

          <Text
            className="text-[#64777A] text-center mt-4"
            style={{
              fontSize: 15,
              lineHeight: 24,
              maxWidth: 540,
            }}
          >
            Three connected capabilities. One more confident
            way to transact.
          </Text>
        </View>

        {/* BENTO GRID */}
        <View
          className={isWide ? "flex-row gap-5" : "gap-5"}
        >

          {/* TRADEGUARD AI — PRIMARY FEATURE */}
          <View
            nativeID="tradeguard"
            className={isWide ? "flex-[1.15]" : "w-full"}
          >
            <View
              className="flex-1 bg-[#073F40] rounded-[24px] p-6 overflow-hidden"
              style={{
                minHeight: isWide ? 470 : 440,
              }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <View className="w-8 h-8 rounded-[10px] bg-[#145F59] items-center justify-center">
                    <Ionicons
                      name="sparkles"
                      size={17}
                      color="#C5E9DD"
                    />
                  </View>

                  <Text className="text-[#C5E9DD] text-[11px] font-sansSemibold tracking-wider">
                    01 · AI RESEARCH
                  </Text>
                </View>

                <Ionicons
                  name="arrow-up-outline"
                  size={19}
                  color="#A8CEC2"
                />
              </View>

              <Text
                className="font-display text-white mt-7"
                style={{
                  fontSize: isWide ? 35 : 31,
                  lineHeight: isWide ? 42 : 38,
                  maxWidth: 380,
                }}
              >
                Know who you&apos;re{"\n"}
                dealing with.
              </Text>

              <Text
                className="text-[#C5DAD4] mt-4"
                style={{
                  fontSize: 14,
                  lineHeight: 23,
                  maxWidth: 410,
                }}
              >
                TradeGuard AI helps you investigate available
                counterparty information, review evidence and
                understand potential risks before committing.
              </Text>

              {/* RESEARCH PREVIEW */}
              <View className="bg-[#FFFFFF] rounded-[16px] p-4 mt-7">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <Ionicons
                      name="globe-outline"
                      size={17}
                      color="#08766F"
                    />
                    <Text className="text-[#102B32] text-[12px] font-sansSemibold">
                      Research overview
                    </Text>
                  </View>

                  <View className="bg-[#E2F2EC] px-2 py-1 rounded-full">
                    <Text className="text-[#08766F] text-[8px] font-sansSemibold">
                      EXAMPLE
                    </Text>
                  </View>
                </View>

                <View className="h-px bg-[#E9EEEA] my-3" />

                {[
                  {
                    icon: "link-outline" as const,
                    label: "Public website information",
                  },
                  {
                    icon: "document-text-outline" as const,
                    label: "Available evidence",
                  },
                  {
                    icon: "alert-circle-outline" as const,
                    label: "Research limitations",
                  },
                ].map((item) => (
                  <View
                    key={item.label}
                    className="flex-row items-center gap-3 py-2"
                  >
                    <View className="w-8 h-8 rounded-lg bg-[#EAF5F1] items-center justify-center">
                      <Ionicons
                        name={item.icon}
                        size={15}
                        color="#08766F"
                      />
                    </View>

                    <Text className="text-[#405853] text-[11px] flex-1">
                      {item.label}
                    </Text>

                    <Ionicons
                      name="chevron-forward"
                      size={14}
                      color="#91A29C"
                    />
                  </View>
                ))}
              </View>

              <PublicLink
                href="/#product"
                className="flex-row items-center gap-2 mt-5 self-start"
              >
                <Text className="text-[#C5E9DD] text-[12px] font-sansSemibold">
                  Discover TradeGuard AI
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={14}
                  color="#C5E9DD"
                />
              </PublicLink>
            </View>
          </View>

          {/* SUPPORTING FEATURES */}
          <View className={isWide ? "flex-1 gap-5" : "w-full gap-5"}>

            {/* AGREEMENTS */}
            <View
              nativeID="agreements"
              className="flex-1 bg-white border border-[#E5EAE5] rounded-[24px] p-6"
              style={{ minHeight: 220 }}
            >
              <View className="flex-row items-center justify-between">
                <View className="w-11 h-11 rounded-[14px] bg-[#E6F2EE] items-center justify-center">
                  <Ionicons
                    name="document-text-outline"
                    size={23}
                    color="#08766F"
                  />
                </View>

                <Text className="text-[#08766F] text-[10px] font-sansSemibold tracking-wider">
                  02 · AGREEMENTS
                </Text>
              </View>

              <Text className="font-display text-[#102B32] text-[25px] mt-5">
                Clear terms. No guesswork.
              </Text>

              <Text className="text-[#64777A] text-[13px] leading-[21px] mt-2">
                Define responsibilities, payment terms, deadlines
                and milestones before work begins.
              </Text>

              <PublicLink
                href="/#how-it-works"
                className="flex-row items-center gap-2 mt-5 self-start"
              >
                <Text className="text-[#08766F] text-[11px] font-sansSemibold">
                  Explore agreements
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={13}
                  color="#08766F"
                />
              </PublicLink>
            </View>

            {/* ESCROW */}
            <View
              nativeID="escrow"
              className="flex-1 bg-[#E5F2EC] border border-[#D4E8DE] rounded-[24px] p-6"
              style={{ minHeight: 220 }}
            >
              <View className="flex-row items-center justify-between">
                <View className="w-11 h-11 rounded-[14px] bg-white items-center justify-center">
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={23}
                    color="#08766F"
                  />
                </View>

                <Text className="text-[#08766F] text-[10px] font-sansSemibold tracking-wider">
                  03 · ESCROW
                </Text>
              </View>

              <Text className="font-display text-[#102B32] text-[25px] mt-5">
                Payments with purpose.
              </Text>

              <Text className="text-[#64777A] text-[13px] leading-[21px] mt-2">
                Manage funding and authorized payment releases
                through supported milestone-based escrow workflows.
              </Text>

              <PublicLink
                href="/#how-it-works"
                className="flex-row items-center gap-2 mt-5 self-start"
              >
                <Text className="text-[#08766F] text-[11px] font-sansSemibold">
                  Explore escrow
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={13}
                  color="#08766F"
                />
              </PublicLink>
            </View>

          </View>
        </View>
      </View>
    </View>
  );
}