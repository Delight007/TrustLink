import { useEffect, useRef, type ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { colors } from "@/theme/tokens";

/** Centered page container with consistent padding. */
export function Screen({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View className={`flex-1 p-6 bg-canvas ${className ?? ""}`} style={style}>
      {children}
    </View>
  );
}

/** Pulsing placeholder block for loading states. */
export function Skeleton({
  className,
  style,
}: {
  className?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.55,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      className={className ?? ""}
      style={[
        { backgroundColor: "#D3DCE2", borderRadius: 8 },
        style,
        { opacity },
      ]}
    />
  );
}

export function Card({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      className={`bg-surface border border-border rounded-card p-4 ${className ?? ""}`}
      style={style}
    >
      {children}
    </View>
  );
}

const BUTTON_VARIANTS = {
  primary: "bg-brand-600",
  danger: "bg-danger",
  secondary: "bg-surfaceMuted border border-border",
  ghost: "bg-transparent",
} as const;

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
}: {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  loading?: boolean;
}) {
  const fg =
    variant === "primary" || variant === "danger" ? colors.surface : colors.textPrimary;
  const fgClass =
    variant === "primary" || variant === "danger" ? "text-surface" : "text-textPrimary";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      className={`min-h-[44px] flex-row items-center justify-center rounded-input px-5 py-3 ${BUTTON_VARIANTS[variant]} ${
        disabled || loading ? "opacity-50" : "active:opacity-85"
      }`}
    >
      {loading ? (
        <ActivityIndicator color={fg} size="small" />
      ) : (
        <Text className={`text-button ${fgClass}`}>{label}</Text>
      )}
    </Pressable>
  );
}

const BADGE_TONES = {
  neutral: { bg: "bg-surfaceMuted", fg: "text-textSecondary" },
  success: { bg: "bg-successBg", fg: "text-success" },
  warning: { bg: "bg-warningBg", fg: "text-warning" },
  danger: { bg: "bg-dangerBg", fg: "text-danger" },
  info: { bg: "bg-infoBg", fg: "text-info" },
} as const;

export function Badge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}) {
  const t = BADGE_TONES[tone];
  return (
    <View className={`self-start rounded-pill px-3 py-1 ${t.bg}`}>
      <Text className={`text-meta font-sansSemibold ${t.fg}`}>{label}</Text>
    </View>
  );
}

/** Full-page placeholder: title + description + optional empty-state card. */
export function PlaceholderScreen({
  title,
  description,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <Screen>
      <Text className="text-pageTitle text-textPrimary">{title}</Text>
      <Text className="text-body text-textSecondary mt-1 mb-6 max-w-[560px]">
        {description}
      </Text>
      <EmptyState title={emptyTitle} description={emptyDescription} />
    </Screen>
  );
}

export function Input({
  label,
  className,
  style,
  ...props
}: TextInputProps & { label?: string; className?: string }) {
  return (
    <View className="gap-1">
      {label ? (
        <Text className="text-meta text-textSecondary font-sansSemibold">{label}</Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textSecondary}
        className={`text-body text-textPrimary bg-surface border border-border rounded-input px-3 py-3 min-h-[44px] ${className ?? ""}`}
        style={style as StyleProp<TextStyle>}
        {...props}
      />
    </View>
  );
}

/** Label/value row used on detail screens. */
export function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View className="flex-row justify-between items-center py-2 border-b border-border gap-4">
      <Text className="text-meta text-textSecondary">{label}</Text>
      <Text className="text-body text-textPrimary font-sansSemibold shrink text-right">
        {value}
      </Text>
    </View>
  );
}

/** Meaningful empty state per docs/03 §8 — never a blank screen. */
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Card className="items-center py-10 px-6 gap-2">
      <Text className="text-sectionTitle text-textPrimary text-center">
        {title}
      </Text>
      <Text className="text-body text-textSecondary text-center max-w-[420px]">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} />
      ) : null}
    </Card>
  );
}
