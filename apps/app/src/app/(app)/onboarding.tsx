import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { authApi, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { shortAddress } from "@/lib/format";

/**
 * First-login profile completion. Shown once after wallet sign-in when
 * the profile has no display_name; completing it unlocks the app.
 */
export default function OnboardingScreen() {
  const { token, walletAddress, refreshUser, user } = useAuth();
  const { required, next } = useLocalSearchParams<{
    required?: string;
    next?: string;
  }>();
  const nextParam = Array.isArray(next) ? next[0] : next;
  const nextPath =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : null;
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  const complete = async () => {
    if (!token) return;
    const name = displayName.trim();
    if (!name) {
      setError("Display name is required");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await authApi.updateMe(token, {
        display_name: name,
        ...(username.trim() ? { username: username.trim() } : {}),
      });
      await refreshUser();
      router.replace(nextPath ?? "/overview");
    } catch (e) {
      setError(
        e instanceof ApiError ? `${e.code}: ${e.message}` : "save failed",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-canvas">
      <View className="mx-auto w-full max-w-[480px] flex-1 justify-center gap-6 px-6 py-16">
        <View className="gap-2">
          <Text className="text-pageTitle text-textPrimary">
            Complete your profile
          </Text>
          <Text className="text-body text-textSecondary">
            Tell counterparties who you are. This is the name shown on your
            agreements.
          </Text>
        </View>

        <View className="rounded-xl border border-borderSubtle bg-surface p-4">
          <Text className="text-meta text-textSecondary">Connected wallet</Text>
          <Text className="text-body font-sansSemibold text-textPrimary mt-1">
            {walletAddress ? shortAddress(walletAddress, 8) : "—"}
          </Text>
          <Text className="text-meta text-textSecondary mt-1">
            {walletAddress ?? ""}
          </Text>
        </View>

        <View className="gap-3">
          <View className="gap-1">
            <Text className="text-body font-sansSemibold text-textPrimary">
              Display name *
            </Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="e.g. Alex Morgan"
              placeholderTextColor="#8A9AA5"
              className="rounded-lg border border-borderSubtle bg-surface px-4 py-3 text-body text-textPrimary"
              autoCapitalize="words"
            />
          </View>
          <View className="gap-1">
            <Text className="text-body font-sansSemibold text-textPrimary">
              Username <Text className="text-textSecondary">(optional)</Text>
            </Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="e.g. alexm"
              placeholderTextColor="#8A9AA5"
              className="rounded-lg border border-borderSubtle bg-surface px-4 py-3 text-body text-textPrimary"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>

        {error ? <Text className="text-body text-danger">{error}</Text> : null}

        <Pressable
          onPress={complete}
          disabled={busy}
          className="rounded-xl bg-brand-600 px-6 py-3 items-center disabled:opacity-60"
        >
          <Text className="text-body font-sansSemibold text-white">
            {busy ? "Saving…" : "Continue to TrustLink"}
          </Text>
        </Pressable>

        {user?.display_name ? (
          <Pressable onPress={() => router.replace(nextPath ?? "/overview")}>
            <Text className="text-body text-brand-600 text-center">
              Skip — profile already complete
            </Text>
          </Pressable>
        ) : null}
      </View>

      <Modal
        visible={required === "1" && !noticeDismissed}
        transparent
        animationType="fade"
        onRequestClose={() => setNoticeDismissed(true)}
      >
        <View className="flex-1 items-center justify-center bg-black/40 px-6">
          <View className="w-full max-w-[360px] gap-3 rounded-2xl bg-white p-5">
            <Text
              accessibilityRole="header"
              className="text-lg font-sansSemibold text-[#10202D]"
            >
              Complete your profile to continue
            </Text>

            <Text className="text-sm font-sans leading-5 text-[#475C69]">
              Finish setting up your TrustLink profile before accessing the
              dashboard.
            </Text>

            <Pressable
              onPress={() => setNoticeDismissed(true)}
              accessibilityRole="button"
              className="min-h-[44px] items-center justify-center rounded-xl bg-[#00675F] px-4"
            >
              <Text className="text-sm font-sansSemibold text-white">
                Continue setup
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
