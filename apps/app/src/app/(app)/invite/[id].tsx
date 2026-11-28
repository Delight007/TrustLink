import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { Screen, Skeleton } from "@/components/ui";
import { agreementsApi, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatToken, shortAddress } from "@/lib/format";
import type { AgreementDetail } from "@/lib/types";

/**
 * Invite landing screen (/invite/{agreementId}).
 *
 * The link only carries the agreement id — authorization is enforced by the
 * API: only the invited participant can read/respond. A signed-in user whose
 * wallet was not invited gets a 404, which we surface as a wallet-mismatch
 * message instead of a generic error.
 */
export default function InviteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token, user } = useAuth();
  const [detail, setDetail] = useState<AgreementDetail | null>(null);
  const [notInvited, setNotInvited] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token || !id) return;
    try {
      setDetail(await agreementsApi.get(token, id));
      setNotInvited(false);
      setError(null);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        setNotInvited(true);
      } else {
        setError(
          e instanceof ApiError
            ? `${e.code}: ${e.message}`
            : "Failed to load invitation",
        );
      }
    }
  }, [token, id]);

  useEffect(() => {
    load();
  }, [load]);

  const respond = async (kind: "accept" | "decline") => {
    if (!token || !id) return;
    setBusy(kind);
    setError(null);
    try {
      if (kind === "accept") {
        await agreementsApi.accept(token, id);
      } else {
        await agreementsApi.decline(token, id);
      }
      router.replace(`/agreement/${id}`);
    } catch (e) {
      setError(
        e instanceof ApiError ? `${e.code}: ${e.message}` : "Action failed",
      );
      setBusy(null);
    }
  };

  if (notInvited) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center gap-4 p-6">
          <View className="h-14 w-14 items-center justify-center rounded-full bg-[#FFF0D8]">
            <Ionicons name="wallet-outline" size={26} color="#8C410B" />
          </View>
          <Text
            accessibilityRole="header"
            className="text-center text-lg font-sansSemibold text-[#10202D]"
          >
            This invitation was sent to a different wallet
          </Text>
          <Text className="text-center text-sm font-sans leading-5 text-[#475C69]">
            Switch wallets to respond. The agreement is tied to the Solana
            address the creator invited.
          </Text>
          <Pressable
            onPress={() => router.replace("/agreements")}
            className="min-h-[44px] items-center justify-center rounded-xl bg-[#00675F] px-5"
          >
            <Text className="text-sm font-sansSemibold text-white">
              Go to agreements
            </Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  if (error && !detail) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Text className="text-center text-sm text-[#B42318]">{error}</Text>
          <Pressable
            onPress={() => router.replace("/agreements")}
            className="min-h-[44px] items-center justify-center rounded-xl bg-[#00675F] px-5"
          >
            <Text className="text-sm font-sansSemibold text-white">Go back</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  if (!detail) {
    return (
      <Screen>
        <View className="flex-1 gap-4 p-6">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </View>
      </Screen>
    );
  }

  const me = detail.participants.find((p) => p.is_me);
  const invited =
    detail.status === "pending_acceptance" &&
    me?.invitation_status === "invited";
  const alreadyDone =
    detail.status !== "pending_acceptance" ||
    (me != null && me.invitation_status !== "invited");

  const creator = detail.participants.find((p) => !p.is_me);
  const inviterLabel = creator?.wallet_address
    ? shortAddress(creator.wallet_address, 6)
    : "The creator";

  return (
    <Screen>
      <View className="flex-1 items-center justify-center p-6">
        <View className="w-full max-w-[420px] gap-5 rounded-2xl bg-white p-6 shadow-md">
          <View className="items-center gap-2">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-[#E4F8F3]">
              <Ionicons name="mail-open-outline" size={26} color="#00675F" />
            </View>
            <Text
              accessibilityRole="header"
              className="text-center text-xl font-sansSemibold text-[#10202D]"
            >
              {inviterLabel} invited you to an agreement
            </Text>
          </View>

          <View className="gap-3 rounded-xl bg-[#F7FAFA] p-4">
            <Text className="text-base font-sansSemibold text-[#10202D]">
              {detail.title}
            </Text>
            {detail.description ? (
              <Text className="text-sm font-sans leading-5 text-[#475C69]">
                {detail.description}
              </Text>
            ) : null}
            <View className="flex-row items-center justify-between">
              <Text className="text-xs font-sans text-[#475C69]">
                Your role:{" "}
                {me?.role === "seller" ? "Seller" : "Buyer"}
              </Text>
              <Text className="text-sm font-sansSemibold text-[#10202D]">
                {formatToken(detail.amount_base_units, detail.token_decimals)}{" "}
                tokens
              </Text>
            </View>
          </View>

          {error ? (
            <Text accessibilityRole="alert" className="text-sm text-[#B42318]">
              {error}
            </Text>
          ) : null}

          {invited ? (
            <View className="gap-2">
              <Pressable
                onPress={() => respond("accept")}
                disabled={busy != null}
                accessibilityRole="button"
                className="min-h-[48px] items-center justify-center rounded-xl bg-[#00675F] px-4 active:bg-[#004B46] disabled:opacity-60"
              >
                <Text className="text-sm font-sansSemibold text-white">
                  {busy === "accept" ? "Accepting…" : "Review & accept"}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => respond("decline")}
                disabled={busy != null}
                accessibilityRole="button"
                className="min-h-[44px] items-center justify-center rounded-xl bg-[#EDF0F3] px-4"
              >
                <Text className="text-sm font-sansSemibold text-[#475C69]">
                  {busy === "decline" ? "Declining…" : "Decline"}
                </Text>
              </Pressable>
              <Text className="text-center text-xs font-sans text-[#667A86]">
                Signed in as {user?.display_name ?? user?.username ?? "you"} —
                review the full terms before accepting.
              </Text>
            </View>
          ) : alreadyDone ? (
            <View className="gap-2">
              <Text className="text-center text-sm font-sans text-[#475C69]">
                {detail.status === "changes_requested"
                  ? "The creator is revising the terms. You'll be able to respond once they resend."
                  : "You've already responded to this invitation."}
              </Text>
              <Pressable
                onPress={() => router.replace(`/agreement/${id}`)}
                className="min-h-[44px] items-center justify-center rounded-xl bg-[#00675F] px-4"
              >
                <Text className="text-sm font-sansSemibold text-white">
                  View agreement
                </Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => router.replace(`/agreement/${id}`)}
              className="min-h-[44px] items-center justify-center rounded-xl bg-[#00675F] px-4"
            >
              <Text className="text-sm font-sansSemibold text-white">
                View agreement
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </Screen>
  );
}
