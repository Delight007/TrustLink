import React, {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

const ScrollYContext = createContext<SharedValue<number> | null>(null);

/** Provides the page scroll offset (shared value) to Reveal children. */
export function ScrollYProvider({
  scrollY,
  children,
}: {
  scrollY: SharedValue<number>;
  children: ReactNode;
}) {
  return (
    <ScrollYContext.Provider value={scrollY}>
      {children}
    </ScrollYContext.Provider>
  );
}

/**
 * Reveals its children (fade + rise) when the page scroll brings them
 * into view. Falls back to fully visible when no scroll context exists
 * (e.g. native screens without the provider).
 */
export function Reveal({
  children,
  distance = 28,
}: {
  children: ReactNode;
  distance?: number;
}) {
  const scrollY = useContext(ScrollYContext);
  const { height } = useWindowDimensions();
  const [top, setTop] = useState(0);

  const style = useAnimatedStyle(() => {
    if (!scrollY) {
      return { opacity: 1, transform: [{ translateY: 0 }] };
    }
    const start = top - height * 0.85;
    const progress = interpolate(
      scrollY.value,
      [start, start + 340],
      [0, 1],
      "clamp",
    );
    return {
      opacity: progress,
      transform: [{ translateY: (1 - progress) * distance }],
    };
  });

  return (
    <Animated.View
      style={style}
      onLayout={(e) => setTop(e.nativeEvent.layout.y)}
    >
      {children}
    </Animated.View>
  );
}
