import { Text, useWindowDimensions, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "@/theme/tokens";

const WIDE_BREAKPOINT = 768;

const BENEFITS = [
  {
    icon: "search-outline",
    label: "Know who you're dealing with.",
  },
  {
    icon: "document-text-outline",
    label: "Agree on clear terms.",
  },
  {
    icon: "lock-closed-outline",
    label: "Keep payments protected.",
  },
] as const;

/** Slim strip summarizing the three core benefits. */
export function TrustBenefitsBar() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;

  return (
    <View className="w-full border-y border-border bg-surface">
      <View
        className={`w-full max-w-[1200px] self-center px-6 ${
          isWide
            ? "py-6 flex-row items-center justify-between gap-8"
            : "py-1"
        }`}
      >
        {BENEFITS.map((b, index) => (
          <View
            key={b.label}
            className={`flex-row items-center gap-3 ${
              isWide
                ? ""
                : `w-full py-2.5 ${index > 0 ? "border-t border-border" : ""}`
            }`}
          >
            <View className="w-9 h-9 rounded-[10px] bg-brand-100 items-center justify-center">
              <Ionicons name={b.icon} size={17} color={colors.brand[700]} />
            </View>
            <Text className="text-body text-textPrimary font-sansSemibold">
              {b.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
