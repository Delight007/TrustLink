
import { Text, useWindowDimensions, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const WIDE_BREAKPOINT = 768;

const STEPS = [
  {
    icon: "search-outline" as const,
    title: "Research",
    description:
      "Use TradeGuard AI to review available counterparty information. Results are based on available sources and may contain uncertainty — they inform your decision, not guarantee it.",
  },
  {
    icon: "document-text-outline" as const,
    title: "Agree",
    description:
      "Create an agreement with scope, amount, responsibilities, deadlines and milestones. Both parties review and accept the same terms.",
  },
  {
    icon: "lock-closed-outline" as const,
    title: "Escrow & complete",
    description:
      "Fund the agreement, submit milestone work, and release payment through authorized on-chain actions. Keep a record of transaction activity.",
  },
] as const;

export function HowItWorksSection() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;

  return (
    <View
      nativeID="how-it-works"
      className="w-full bg-white"
    >
      <View
        className={`w-full max-w-[1200px] self-center px-6 ${
          isWide ? "py-20" : "py-14"
        }`}
      >

        {/* SECTION HEADING */}
        <View className="items-center">
          <Text
            className="font-display text-[#102B32] text-center"
            style={{
              fontSize: isWide ? 42 : 32,
              lineHeight: isWide ? 49 : 39,
            }}
          >
            One clear process. Every step{" "}
            <Text
              className="font-displayItalic"
              style={{ color: "#0C8278" }}
            >
              protected.
            </Text>
          </Text>

          <View
            style={{
              width: 110,
              height: 3,
              backgroundColor: "#0C8278",
              borderRadius: 10,
              marginTop: 12,
              transform: [{ rotate: "-3deg" }],
            }}
          />

          <Text
            className="text-[#64777A] text-center"
            style={{
              fontSize: 15,
              lineHeight: 24,
              maxWidth: 550,
              marginTop: 20,
            }}
          >
            From first research to final payment, every stage
            of your deal is defined, agreed, and recorded.
          </Text>
        </View>

        {/* DESKTOP PROCESS */}
        {isWide ? (
          <View className="mt-14">

            {/* CONNECTING LINE */}
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                top: 32,
                left: "16.66%",
                right: "16.66%",
                height: 1,
                backgroundColor: "#D6E0DC",
              }}
            />

            <View className="flex-row">
              {STEPS.map((step, index) => (
                <View
                  key={step.title}
                  className="flex-1 items-center px-5"
                >

                  {/* ICON CIRCLE */}
                  <View
                    className="items-center justify-center rounded-full bg-[#E1F3EF]"
                    style={{
                      width: 64,
                      height: 64,
                      borderWidth: 1,
                      borderColor: "#D2EBE5",
                      zIndex: 2,
                    }}
                  >
                    <Ionicons
                      name={step.icon}
                      size={29}
                      color="#075D59"
                    />
                  </View>

                  {/* NUMBER BADGE */}
                  <View
                    className="absolute items-center justify-center rounded-full bg-[#08766F]"
                    style={{
                      width: 19,
                      height: 19,
                      top: -9,
                      zIndex: 3,
                    }}
                  >
                    <Text className="text-white text-[10px] font-sansBold">
                      {index + 1}
                    </Text>
                  </View>

                  <Text className="font-sansSemibold text-[#102B32] text-[16px] mt-5 text-center">
                    {step.title}
                  </Text>

                  <Text
                    className="text-[#64777A] text-[13px] text-center mt-2"
                    style={{
                      lineHeight: 21,
                      maxWidth: 290,
                    }}
                  >
                    {step.description}
                  </Text>

                </View>
              ))}
            </View>
          </View>
        ) : (

          /* MOBILE VERTICAL PROCESS */
          <View className="mt-10">

            {STEPS.map((step, index) => (
              <View
                key={step.title}
                className="flex-row gap-5"
                style={{
                  paddingBottom: index === STEPS.length - 1 ? 0 : 36,
                }}
              >

                {/* ICON AND TIMELINE */}
                <View className="items-center">
                  <View
                    className="items-center justify-center rounded-full bg-[#E1F3EF]"
                    style={{
                      width: 58,
                      height: 58,
                      borderWidth: 1,
                      borderColor: "#D2EBE5",
                    }}
                  >
                    <Ionicons
                      name={step.icon}
                      size={26}
                      color="#075D59"
                    />
                  </View>

                  {/* NUMBER BADGE */}
                  <View
                    className="absolute items-center justify-center rounded-full bg-[#08766F]"
                    style={{
                      width: 20,
                      height: 20,
                      top: -8,
                      zIndex: 3,
                    }}
                  >
                    <Text className="text-white text-[10px] font-sansBold">
                      {index + 1}
                    </Text>
                  </View>

                  {index !== STEPS.length - 1 && (
                    <View
                      style={{
                        width: 1,
                        flex: 1,
                        minHeight: 35,
                        backgroundColor: "#D6E0DC",
                        marginTop: 8,
                      }}
                    />
                  )}
                </View>

                {/* STEP DETAILS */}
                <View className="flex-1 pt-1">
                  <Text className="text-[#08766F] text-[11px] font-sansSemibold tracking-widest">
                    STEP 0{index + 1}
                  </Text>

                  <Text className="font-sansSemibold text-[#102B32] text-[17px] mt-1">
                    {step.title}
                  </Text>

                  <Text
                    className="text-[#64777A] text-[13px] mt-2"
                    style={{ lineHeight: 21 }}
                  >
                    {step.description}
                  </Text>
                </View>

              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
