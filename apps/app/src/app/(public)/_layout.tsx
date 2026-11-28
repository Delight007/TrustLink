
import { Slot } from "expo-router";
import { View } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";

import { PublicFooter } from "@/components/public/PublicFooter";
import { PublicHeader } from "@/components/public/PublicHeader";
import { ScrollYProvider } from "@/components/public/ScrollReveal";

export default function PublicLayout() {
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  return (
    <View className="flex-1 bg-white">

      {/* Page content scrolls underneath the fixed header */}
      <ScrollYProvider scrollY={scrollY}>
      <Animated.ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View className="flex-1">
          <Slot />
          <View className="flex-1" />
          <PublicFooter />
        </View>
      </Animated.ScrollView>
      </ScrollYProvider>

      {/* Shared header stays above page content */}
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          elevation: 100,
        }}
      >
        <PublicHeader />
      </View>

    </View>
  );
}
