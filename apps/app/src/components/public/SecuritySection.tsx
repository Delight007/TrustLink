
import { Text, useWindowDimensions, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const WIDE_BREAKPOINT = 900;

const POINTS = [
  {
    icon: "key-outline" as const,
    number: "01",
    title: "You control your wallet",
    description:
      "Connect and authorize with your own wallet. TrustLink never asks for private keys or seed phrases.",
  },
  {
    icon: "code-slash-outline" as const,
    number: "02",
    title: "On-chain authorization rules",
    description:
      "Escrow actions follow the on-chain program and its authorization rules — not discretionary actions by TrustLink staff.",
  },
  {
    icon: "analytics-outline" as const,
    number: "03",
    title: "AI research is informational",
    description:
      "TradeGuard AI presents available evidence and signals with their limitations. It supports your decisions, not replaces them.",
  },
  {
    icon: "document-text-outline" as const,
    number: "04",
    title: "A clearer transaction record",
    description:
      "Agreements and transaction activity help preserve a record of what was agreed and what happened.",
  },
] as const;

export function SecuritySection() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;

  return (
    <View
      nativeID="security"
      className="w-full bg-[#073F40] overflow-hidden"
    >
      <View className="w-full max-w-[1280px] self-center px-6 py-20">

        {/* SECTION INTRO */}
        <View className="mb-14">
          <Text className="text-[#A9DFD1] text-[11px] font-sansSemibold tracking-[2px]">
            TRUST BY DESIGN
          </Text>

          <Text
            className="font-display text-white mt-4"
            style={{
              fontSize: isWide ? 44 : 35,
              lineHeight: isWide ? 52 : 42,
              maxWidth: 700,
            }}
          >
            Your wallet. Your decisions.{"\n"}
            <Text className="font-displayItalic text-[#A9DFD1]">
              Your control.
            </Text>
          </Text>

          <Text
            className="text-[#C5DAD4] mt-4"
            style={{
              fontSize: 15,
              lineHeight: 25,
              maxWidth: 590,
            }}
          >
            TrustLink is designed around user authorization,
            transparent agreements and evidence-informed decisions.
            You remain in control of the actions that matter.
          </Text>
        </View>

        {/* MAIN CONTENT */}
        <View
          className={isWide ? "flex-row items-center gap-16" : "gap-12"}
        >

          {/* LEFT: WALLET CONTROL VISUAL */}
          <View className={isWide ? "flex-1" : "w-full"}>
            <WalletControlVisual />
          </View>

          {/* RIGHT: SECURITY PRINCIPLES */}
          <View className={isWide ? "flex-1" : "w-full"}>
            {POINTS.map((point, index) => (
              <View
                key={point.number}
                className={`flex-row gap-4 ${
                  index !== POINTS.length - 1
                    ? "mb-7 pb-7 border-b border-[#28605B]"
                    : ""
                }`}
              >
                <View className="w-11 h-11 rounded-[14px] bg-[#145B55] border border-[#33766C] items-center justify-center">
                  <Ionicons
                    name={point.icon}
                    size={20}
                    color="#A9DFD1"
                  />
                </View>

                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-[#8ABBB0] text-[10px] font-sansSemibold">
                      {point.number}
                    </Text>
                    <Text className="text-white text-[15px] font-sansSemibold">
                      {point.title}
                    </Text>
                  </View>

                  <Text
                    className="text-[#B9D2CA] text-[13px] mt-2"
                    style={{ lineHeight: 21 }}
                  >
                    {point.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* BOTTOM STATEMENT */}
        <View className="mt-16 pt-6 border-t border-[#28605B] flex-row items-center gap-3">
          <Ionicons
            name="shield-checkmark-outline"
            size={21}
            color="#A9DFD1"
          />
          <Text
            className="text-[#C5DAD4] text-[12px] flex-1"
            style={{ lineHeight: 19 }}
          >
            Trust should be visible in how a transaction works,
            not just in what a platform promises.
          </Text>
        </View>

      </View>
    </View>
  );
}

/* Static illustrative wallet authorization visual. */
function WalletControlVisual() {
  return (
    <View
      className="bg-[#0B4B48] rounded-[26px] border border-[#286C62] p-5 overflow-hidden"
      style={{
        boxShadow: "0 20px 55px rgba(0,0,0,0.16)",
      }}
    >

      {/* TOP LABEL */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Ionicons
            name="shield-checkmark"
            size={17}
            color="#A9DFD1"
          />
          <Text className="text-[#C5E9DD] text-[11px] font-sansSemibold">
            YOUR CONTROL
          </Text>
        </View>

        <View className="bg-[#17675C] px-2.5 py-1 rounded-full">
          <Text className="text-[#C5E9DD] text-[8px] font-sansSemibold">
            ILLUSTRATIVE
          </Text>
        </View>
      </View>

      {/* MAIN WALLET PANEL */}
      <View className="bg-white rounded-[19px] p-5 mt-6">
        <View className="flex-row items-center justify-between">
          <Text className="text-[#71817B] text-[10px] font-sansSemibold">
            WALLET CONNECTION
          </Text>
          <Ionicons
            name="wallet-outline"
            size={19}
            color="#08766F"
          />
        </View>

        <View className="flex-row items-center gap-3 mt-5">
          <View className="w-12 h-12 rounded-[15px] bg-[#E0F1EA] items-center justify-center">
            <Ionicons
              name="key-outline"
              size={24}
              color="#08766F"
            />
          </View>

          <View className="flex-1">
            <Text className="text-[#102B32] text-[14px] font-sansSemibold">
              Your wallet
            </Text>
            <Text className="text-[#82918C] text-[10px] mt-1">
              You hold your private keys
            </Text>
          </View>

          <Ionicons
            name="checkmark-circle"
            size={21}
            color="#16836F"
          />
        </View>

        <View className="h-px bg-[#E4EAE5] my-5" />

        {/* AUTHORIZATION FLOW */}
        <Text className="text-[#71817B] text-[10px] font-sansSemibold">
          TRANSACTION AUTHORIZATION
        </Text>

        <View className="mt-4 gap-4">

          <AuthorizationStep
            icon="document-text-outline"
            title="Review agreement"
            description="Check the terms before proceeding"
          />

          <View className="ml-4 w-px h-4 bg-[#C8DDD4]" />

          <AuthorizationStep
            icon="finger-print-outline"
            title="Authorize with wallet"
            description="Approve the requested transaction"
          />

          <View className="ml-4 w-px h-4 bg-[#C8DDD4]" />

          <AuthorizationStep
            icon="code-slash-outline"
            title="On-chain execution"
            description="The program enforces its rules"
          />

        </View>
      </View>

      {/* FOOTNOTE */}
      <View className="flex-row items-start gap-2 mt-5">
        <Ionicons
          name="information-circle-outline"
          size={16}
          color="#A9DFD1"
        />
        <Text
          className="text-[#B9D2CA] text-[10px] flex-1"
          style={{ lineHeight: 17 }}
        >
          Conceptual illustration of the authorization model.
          Actual transaction requirements depend on the action
          and connected wallet.
        </Text>
      </View>
    </View>
  );
}

function AuthorizationStep({
  icon,
  title,
  description,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  description: string;
}) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="w-8 h-8 rounded-[10px] bg-[#E7F3ED] items-center justify-center">
        <Ionicons
          name={icon}
          size={16}
          color="#08766F"
        />
      </View>

      <View className="flex-1">
        <Text className="text-[#102B32] text-[11px] font-sansSemibold">
          {title}
        </Text>
        <Text className="text-[#82918C] text-[9px] mt-1">
          {description}
        </Text>
      </View>
    </View>
  );
}