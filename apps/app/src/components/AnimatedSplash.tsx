import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const SHIELD =
  "M50 8 L88 24 V52 C88 72 72 86 50 94 C28 86 12 72 12 52 V24 Z";

/**
 * Branded splash: shield stroke draws on, then the wordmark fades in.
 * Render as a full-screen overlay while the app boots / after login.
 */
export function AnimatedSplash() {
  const draw = useSharedValue(0);
  const fade = useSharedValue(0);

  useEffect(() => {
    draw.value = withTiming(1, {
      duration: 900,
      easing: Easing.out(Easing.cubic),
    });
    fade.value = withDelay(
      550,
      withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) }),
    );
  }, [draw, fade]);

  const strokeProps = useAnimatedProps(() => ({
    strokeDashoffset: 320 * (1 - draw.value),
  }));

  const wordmarkStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ translateY: 8 * (1 - fade.value) }],
  }));

  return (
    <View style={styles.root}>
      <Svg width={120} height={120} viewBox="0 0 100 100">
        <AnimatedPath
          d={SHIELD}
          fill="none"
          stroke="#42E7CE"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={320}
          animatedProps={strokeProps}
        />
        <Path d="M38 48 L47 57 L64 38" fill="none" stroke="#42E7CE" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      <Animated.Text style={[styles.wordmark, wordmarkStyle]}>
        TrustLink
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#041F28",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  wordmark: {
    marginTop: 20,
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
});
