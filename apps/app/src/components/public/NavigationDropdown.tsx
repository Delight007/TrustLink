import { useEffect, useRef } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { PublicLink } from "@/components/public/PublicLink";
import type { PublicNavItem } from "@/lib/public-navigation";
import { colors } from "@/theme/tokens";

interface NavigationDropdownProps {
  item: PublicNavItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Desktop nav dropdown. The trigger toggles a transparent Modal that
 * provides the outside-click backdrop and Escape-to-close behaviour
 * (supported by both native and React Native Web). Only one dropdown
 * is open at a time — controlled by the parent via `open`.
 */
export function NavigationDropdown({
  item,
  open,
  onOpenChange,
}: NavigationDropdownProps) {
  const triggerRef = useRef<View>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rotation = useSharedValue(open ? 1 : 0);

  useEffect(() => {
    rotation.value = withTiming(open ? 1 : 0, { duration: 200 });
  }, [open, rotation]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${interpolate(rotation.value, [0, 1], [0, 180])}deg`,
      },
    ],
  }));

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => onOpenChange(false), 150);
  };

  const close = (returnFocus = false) => {
    onOpenChange(false);
    if (returnFocus) {
      // RNW exposes the host DOM node on View refs; focus is a no-op elsewhere.
      (triggerRef.current as unknown as { focus?: () => void } | null)?.focus?.();
    }
  };

  return (
    <View>
      <Pressable
        ref={triggerRef}
        onPress={() => onOpenChange(!open)}
        onHoverIn={() => {
          cancelClose();
          onOpenChange(true);
        }}
        onHoverOut={scheduleClose}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        className="flex-row items-center gap-1 px-3 py-2 rounded-input"
      >
        <Text
          className={`text-body ${
            open ? "text-brand-700 font-sansSemibold" : "text-textPrimary"
          }`}
        >
          {item.label}
        </Text>
        <Animated.View style={chevronStyle}>
          <Ionicons
            name="chevron-down"
            size={14}
            color={open ? colors.brand[700] : colors.textSecondary}
          />
        </Animated.View>
      </Pressable>

      {open ? (
        <Pressable
          className="absolute left-0 top-full z-50 mt-1.5 w-[340px] max-w-[85vw] bg-surface border border-border rounded-card p-2"
          onHoverIn={cancelClose}
          onHoverOut={scheduleClose}
          style={{ elevation: 50 }}
        >
          {item.children?.map((child) =>
            child.href ? (
              <PublicLink
                key={child.label}
                href={child.href}
                onPress={() => close()}
                className="px-4 py-3 rounded-input"
              >
                <Text className="text-body text-textPrimary font-sansSemibold">
                  {child.label}
                </Text>
                <Text className="text-meta text-textSecondary mt-0.5">
                  {child.description}
                </Text>
              </PublicLink>
            ) : (
              <View key={child.label} className="px-4 py-3 opacity-60">
                <Text className="text-body text-textSecondary font-sansSemibold">
                  {child.label}
                </Text>
                <Text className="text-meta text-textSecondary mt-0.5">
                  {child.description} · Coming soon
                </Text>
              </View>
            ),
          )}
        </Pressable>
      ) : null}
    </View>
  );
}
