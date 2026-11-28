import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PublicLink } from "@/components/public/PublicLink";
import { PUBLIC_NAV_ITEMS } from "@/lib/public-navigation";
import { colors } from "@/theme/tokens";

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Mobile nav drawer. Dropdown groups become expandable accordion
 * sections (single-open). Rendered in a transparent Modal so the
 * backdrop handles outside taps and Escape closes on web/native.
 */
export function MobileNavigation({ open, onClose }: MobileNavigationProps) {
  const insets = useSafeAreaInsets();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 flex-row justify-end">
        <Pressable
          className="absolute inset-0 bg-black/40"
          onPress={onClose}
          accessibilityLabel="Close menu"
        />
        <View
          className="w-[320px] max-w-[85%] h-full bg-surface border-l border-border"
          style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
        >
          <View className="flex-row items-center justify-between px-4 h-16 border-b border-border">
            <Text className="text-sectionTitle text-textPrimary font-sansSemibold">Menu</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close menu"
              className="p-2"
            >
              <Ionicons name="close" size={22} color={colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView className="flex-1 px-4 py-4">
            {PUBLIC_NAV_ITEMS.map((item) =>
              item.children ? (
                <View key={item.label} className="mb-1">
                  <Pressable
                    onPress={() =>
                      setExpanded(expanded === item.label ? null : item.label)
                    }
                    accessibilityRole="button"
                    accessibilityState={{ expanded: expanded === item.label }}
                    className="flex-row items-center justify-between px-3 py-3 rounded-input"
                  >
                    <Text className="text-body text-textPrimary font-sansSemibold">
                      {item.label}
                    </Text>
                    <Ionicons
                      name={expanded === item.label ? "chevron-up" : "chevron-down"}
                      size={16}
                      color={colors.textSecondary}
                    />
                  </Pressable>
                  {expanded === item.label ? (
                    <View className="pl-3">
                      {item.children.map((child) =>
                        child.href ? (
                          <PublicLink
                            key={child.label}
                            href={child.href}
                            onPress={onClose}
                            className="px-3 py-3 rounded-input"
                          >
                            <Text className="text-body text-textPrimary font-sans">
                              {child.label}
                            </Text>
                            <Text className="text-meta text-textSecondary mt-0.5 font-sans">
                              {child.description}
                            </Text>
                          </PublicLink>
                        ) : (
                          <View key={child.label} className="px-3 py-3 opacity-60">
                            <Text className="text-body text-textSecondary font-sans">
                              {child.label}
                            </Text>
                            <Text className="text-meta text-textSecondary mt-0.5 font-sans">
                              {child.description} · Coming soon
                            </Text>
                          </View>
                        ),
                      )}
                    </View>
                  ) : null}
                </View>
              ) : (
                <PublicLink
                  key={item.label}
                  href={item.href!}
                  onPress={onClose}
                  className="px-3 py-3 mb-1 rounded-input"
                >
                  <Text className="text-body text-textPrimary font-sansSemibold">
                    {item.label}
                  </Text>
                </PublicLink>
              ),
            )}
          </ScrollView>

          <View className="px-4 py-4 gap-3 border-t border-border">
            <PublicLink
              href="/login"
              onPress={onClose}
              className="border border-border rounded-pill py-3 items-center"
            >
              <Text className="text-button text-textPrimary font-sansSemibold">Sign in</Text>
            </PublicLink>
            <PublicLink
              href="/login"
              onPress={onClose}
              className="bg-brand-700 rounded-pill py-3 items-center"
            >
              <Text className="text-button text-surface font-sansSemibold">Launch app</Text>
            </PublicLink>
          </View>
        </View>
      </View>
    </Modal>
  );
}
