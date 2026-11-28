
import { Text, useWindowDimensions, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { PublicLink } from "@/components/public/PublicLink";

const WIDE_BREAKPOINT = 900;

const FEATURES = [
  {
    icon: "search-outline" as const,
    title: "Counterparty research",
    description: "Understand who you&apos;re dealing with.",
  },
  {
    icon: "document-text-outline" as const,
    title: "Clear agreements",
    description: "Put responsibilities and milestones in writing.",
  },
  {
    icon: "shield-checkmark-outline" as const,
    title: "Protected payments",
    description: "Use milestone-based on-chain escrow.",
  },
];

export function ProductPreviewSection() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;

  return (
    <View
      nativeID="product"
      className="w-full bg-white border-y border-[#E2EAE5]"
    >
      <View className="w-full max-w-[1280px] self-center px-6 py-20">

        <View
          className={isWide
            ? "flex-row items-center gap-16"
            : "flex-col"
          }
        >
          {/* LEFT: PRODUCT INTERFACE */}
          <View className={isWide ? "flex-[1.35]" : "w-full"}>
            <DashboardMockup isWide={isWide} />

            <Text className="text-[#82918D] text-[11px] text-center mt-4">
              Illustrative TrustLink workspace preview
            </Text>
          </View>

          {/* RIGHT: PRODUCT EXPLANATION */}
          <View className={isWide ? "flex-1" : "w-full mt-12"}>

            <View className="flex-row items-center self-start gap-2 bg-[#E0F1EC] border border-[#C8E5DC] rounded-full px-3 py-2">
              <Ionicons
                name="sparkles"
                size={15}
                color="#08766F"
              />
              <Text className="text-[#08766F] text-[11px] font-sansSemibold">
                THE TRUSTLINK WORKSPACE
              </Text>
            </View>

            <Text
              className="font-display text-[#102B32] mt-5"
              style={{
                fontSize: isWide ? 43 : 35,
                lineHeight: isWide ? 49 : 41,
              }}
            >
              A clearer way to{"\n"}
              <Text className="font-displayItalic text-[#0C8278]">
                transact.
              </Text>
            </Text>

            <Text
              className="text-[#64777A] mt-5"
              style={{
                fontSize: 15,
                lineHeight: 25,
                maxWidth: 440,
              }}
            >
              TrustLink brings counterparty research, clear
              agreements and milestone-based escrow together.
              Know what you&apos;re agreeing to and how your
              payments are protected before work begins.
            </Text>

            {/* FEATURE POINTS */}
            <View className="mt-7 gap-5">
              {FEATURES.map((feature) => (
                <View
                  key={feature.title}
                  className="flex-row items-center gap-4"
                >
                  <View className="w-11 h-11 rounded-[14px] bg-white border border-[#E0E9E4] items-center justify-center">
                    <Ionicons
                      name={feature.icon}
                      size={21}
                      color="#08766F"
                    />
                  </View>

                  <View className="flex-1">
                    <Text className="text-[#102B32] text-[14px] font-sansSemibold">
                      {feature.title}
                    </Text>
                    <Text className="text-[#71817D] text-[12px] mt-1">
                      {feature.description}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View className="mt-8">
              <PublicLink
                href="/#tradeguard"
                className="flex-row items-center self-start gap-3 bg-[#063F40] px-6 py-3.5 rounded-full"
              >
                <Text className="text-white text-[13px] font-sansSemibold">
                  Explore TradeGuard AI
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={15}
                  color="#FFFFFF"
                />
              </PublicLink>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

/* Static marketing preview. Not a live dashboard. */
function DashboardMockup({
  isWide,
}: {
  isWide: boolean;
}) {
  return (
    <View
      className="w-full bg-white border border-[#E1E9E4] rounded-[20px] overflow-hidden"
      style={{
        boxShadow: "0 22px 60px rgba(16,43,50,0.10)",
      }}
    >
      {/* WINDOW TOP BAR */}
      <View className="flex-row items-center gap-2 px-4 py-3 border-b border-[#E8EEEA]">
        <View className="w-2.5 h-2.5 rounded-full bg-[#E99A91]" />
        <View className="w-2.5 h-2.5 rounded-full bg-[#E9C47D]" />
        <View className="w-2.5 h-2.5 rounded-full bg-[#80B99B]" />

        <View className="flex-1 items-center">
          <Text className="text-[#879590] text-[10px]">
            app.trustlink
          </Text>
        </View>

        <Ionicons
          name="shield-checkmark-outline"
          size={16}
          color="#08766F"
        />
      </View>

      <View className="flex-row">

        {/* SIDEBAR */}
        {isWide && (
          <View className="w-[125px] bg-[#073F40] py-5 px-3">

            <View className="flex-row items-center gap-2 mb-8">
              <View className="w-6 h-6 rounded-[7px] bg-[#0E8279] items-center justify-center">
                <Text className="text-white text-[11px] font-sansBold">
                  T
                </Text>
              </View>
              <Text className="text-white text-[11px] font-sansSemibold">
                TrustLink
              </Text>
            </View>

            {[
              { icon: "grid-outline" as const, label: "Overview" },
              { icon: "search-outline" as const, label: "Research" },
              { icon: "document-text-outline" as const, label: "Agreements" },
              { icon: "time-outline" as const, label: "Activity" },
            ].map((item, index) => (
              <View
                key={item.label}
                className={`flex-row items-center gap-2 px-2 py-2.5 rounded-lg mb-2 ${
                  index === 0 ? "bg-[#126B66]" : ""
                }`}
              >
                <Ionicons
                  name={item.icon}
                  size={13}
                  color={index === 0 ? "#FFFFFF" : "#A8C7C1"}
                />
                <Text
                  className={`text-[9px] ${
                    index === 0
                      ? "text-white font-sansSemibold"
                      : "text-[#A8C7C1]"
                  }`}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* MAIN WORKSPACE */}
        <View className="flex-1 bg-[#F8FAF8] p-3 md:p-5 gap-4">

          {/* DASHBOARD HEADER */}
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-[#102B32] text-[15px] font-sansSemibold">
                Your workspace
              </Text>
              <Text className="text-[#84918D] text-[9px] mt-1">
                Manage your transactions with confidence
              </Text>
            </View>

            <View className="w-8 h-8 rounded-full bg-[#E1F0EB] items-center justify-center">
              <Ionicons
                name="person-outline"
                size={15}
                color="#08766F"
              />
            </View>
          </View>

          {/* WORKSPACE OVERVIEW */}
          <View className="flex-row gap-2">
            {[
              {
                icon: "search-outline" as const,
                label: "Research",
                value: "Counterparties",
              },
              {
                icon: "document-text-outline" as const,
                label: "Agreements",
                value: "Clear terms",
              },
              {
                icon: "lock-closed-outline" as const,
                label: "Escrow",
                value: "Protected",
              },
            ].map((item) => (
              <View
                key={item.label}
                className="flex-1 bg-white border border-[#E5ECE7] rounded-xl p-2.5"
              >
                <Ionicons
                  name={item.icon}
                  size={16}
                  color="#08766F"
                />
                <Text className="text-[#82908B] text-[8px] mt-3">
                  {item.label}
                </Text>
                <Text className="text-[#102B32] text-[9px] font-sansSemibold mt-1">
                  {item.value}
                </Text>
              </View>
            ))}
          </View>

          {/* AGREEMENT PREVIEW */}
          <View className="bg-white border border-[#E5ECE7] rounded-xl p-3">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[#84918D] text-[9px]">
                  AGREEMENT PREVIEW
                </Text>
                <Text className="text-[#102B32] text-[12px] font-sansSemibold mt-1">
                  Website redesign
                </Text>
              </View>

              <View className="bg-[#E2F2EC] px-2.5 py-1 rounded-full">
                <Text className="text-[#08766F] text-[8px] font-sansSemibold">
                  Illustrative
                </Text>
              </View>
            </View>

            <View className="h-px bg-[#E9EEEA] my-3" />

            {[
              {
                label: "Research and review",
                status: "Completed",
                color: "#16836F",
              },
              {
                label: "Agreement terms",
                status: "Accepted",
                color: "#16836F",
              },
              {
                label: "Milestone delivery",
                status: "In progress",
                color: "#B27B35",
              },
            ].map((item, index) => (
              <View
                key={item.label}
                className="flex-row items-center justify-between py-2"
              >
                <View className="flex-row items-center gap-2">
                  <View
                    className="w-6 h-6 rounded-full items-center justify-center"
                    style={{
                      backgroundColor:
                        index === 2 ? "#F8F0E3" : "#E2F2EC",
                    }}
                  >
                    <Ionicons
                      name={
                        index === 2
                          ? "time-outline"
                          : "checkmark"
                      }
                      size={12}
                      color={item.color}
                    />
                  </View>

                  <Text className="text-[#465B57] text-[9px]">
                    {item.label}
                  </Text>
                </View>

                <Text
                  className="text-[8px] font-sansSemibold"
                  style={{ color: item.color }}
                >
                  {item.status}
                </Text>
              </View>
            ))}
          </View>

          {/* ESCROW INFORMATION */}
          <View className="flex-row items-center gap-3 bg-[#EAF5F1] border border-[#D7EAE2] rounded-xl p-3">
            <View className="w-9 h-9 rounded-full bg-white items-center justify-center">
              <Ionicons
                name="shield-checkmark"
                size={19}
                color="#08766F"
              />
            </View>

            <View className="flex-1">
              <Text className="text-[#155D55] text-[10px] font-sansSemibold">
                Milestone-based escrow
              </Text>
              <Text className="text-[#65837B] text-[8px] mt-1">
                Payments follow authorized agreement actions.
              </Text>
            </View>
          </View>

        </View>
      </View>
    </View>
  );
}
