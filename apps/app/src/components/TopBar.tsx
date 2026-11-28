// import { Text, View } from "react-native";

// import { Badge } from "@/components/ui";

// /** Shared top bar: page context + network indicator (docs/03 §5). */
// export function TopBar({ title }: { title: string }) {
//   return (
//     <View className="flex-row items-center justify-between px-6 py-4 bg-surface border-b border-border min-h-14">
//       <Text className="text-sectionTitle text-textPrimary">{title}</Text>
//       <Badge label="Devnet" tone="info" />
//     </View>
//   );
// }


import type { RefObject } from "react";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type TopBarProps = {
  title?: string;
  logoSource?: ImageSourcePropType;
  blurTarget?: RefObject<View | null>;
};

export function TopBar({
  logoSource,
  blurTarget,
}: TopBarProps) {
  const { top } = useSafeAreaInsets();
  const isAndroid = Platform.OS === "android";

  if (Platform.OS !== "ios" && !isAndroid) return null;

  return (
    <View className="px-4 pb-2" style={{ paddingTop: top + 8 }}>
      <View className="rounded-[20px] shadow-md">
        <View className="relative overflow-hidden rounded-[20px] border border-[#B7E9E3]/35 bg-[#062832]/80">
          <BlurView
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            tint="dark"
            intensity={65}
            {...(blurTarget ? { blurTarget } : {})}
            blurMethod={
              isAndroid && blurTarget ? "dimezisBlurViewSdk31Plus" : "none"
            }
          />

          <View className="min-h-[58px] flex-row items-center justify-between gap-3 px-4">
            {logoSource ? (
              <Image
                source={logoSource}
                resizeMode="contain"
                style={{ height: 32, width: 132 }}
                accessible
                accessibilityLabel="TrustLink"
              />
            ) : (
              <View className="min-w-0 flex-row items-center gap-2">
                <Ionicons name="shield-checkmark" size={25} color="#38DDC6" />
                <Text
                  numberOfLines={1}
                  className="shrink text-lg font-sansSemibold text-white"
                >
                  TrustLink
                </Text>
              </View>
            )}

            <View className="shrink-0 rounded-lg border border-[#83F0DE]/60 bg-[#83F0DE]/10 px-2.5 py-1">
              <Text className="text-xs font-sansSemibold text-[#83F0DE]">
                Devnet
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}