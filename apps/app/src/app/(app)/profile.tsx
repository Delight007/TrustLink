import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { Link, router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { useEffect, useState } from "react";

import { agreementsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AgreementSummary } from "@/lib/types";
import { shortAddress } from "@/lib/format";

const tabs = ["Trust Passport", "Transaction History", "Reputation"] as const;
type ProfileTab = (typeof tabs)[number];

type ProfileData = {
  displayName?: string | undefined;
  username?: string | undefined;
  trustScore?: number | undefined;
  completedDeals?: number | undefined;
  activeAgreements?: number | undefined;
  disputes?: number | undefined;
  identityVerified?: boolean | undefined;
  walletVerified?: boolean | undefined;
  emailVerified?: boolean | undefined;
  transactions?: readonly {
    id: string;
    title: string;
    description: string;
  }[];
};

const cardClass = "rounded-2xl bg-white p-4 shadow-md sm:p-5";
const headingClass = "text-base font-sansSemibold text-[#10202D]";
const bodyClass = "text-sm font-sans leading-5 text-[#475C69]";
const mutedClass = "text-xs font-sans text-[#526574]";

function Metric({
  label,
  value,
}: {
  label: string;
  value?: number | undefined;
}) {
  return (
    <View className="min-w-[100px] flex-1 gap-1">
      <Text className="text-[23px] font-sansSemibold leading-7 text-[#10202D]">
        {value ?? "—"}
      </Text>
      <Text className={mutedClass}>{label}</Text>
    </View>
  );
}

function VerificationRow({
  label,
  verified,
}: {
  label: string;
  verified?: boolean | undefined;
}) {
  return (
    <View className="min-h-[46px] flex-row items-center gap-2">
      <Ionicons
        name={verified ? "shield-checkmark" : "shield-outline"}
        size={17}
        color={verified ? "#008577" : "#627785"}
      />
      <Text className="min-w-0 flex-1 text-sm font-sansSemibold text-[#10202D]">
        {label}
      </Text>
      <Text
        className={`text-xs font-sansSemibold ${
          verified ? "text-[#006753]" : "text-[#526574]"
        }`}
      >
        {verified === true
          ? "Verified"
          : verified === false
            ? "Unverified"
            : "Unavailable"}
      </Text>
    </View>
  );
}

function WalletAddressRow({ address }: { address?: string | undefined }) {
  const [feedback, setFeedback] = useState<{
    address: string;
    copied: boolean;
  } | null>(null);

  const currentFeedback = feedback?.address === address ? feedback : null;

  async function copyAddress() {
    if (!address) return;

    try {
      const copied = await Clipboard.setStringAsync(address);
      setFeedback({ address, copied });
    } catch {
      setFeedback({ address, copied: false });
    }
  }

  return (
    <View className="gap-2">
      <Text className="text-sm font-sansSemibold text-[#10202D]">
        Wallet address
      </Text>

      <View className="flex-row items-center gap-2 rounded-xl bg-[#F0F6F6] px-3 py-1">
        <Ionicons name="wallet-outline" size={18} color="#00675F" />

        <Text
          selectable
          className="min-w-0 flex-1 text-sm font-sans text-[#10202D]"
        >
          {address ? shortAddress(address, 8) : "No wallet connected"}
        </Text>

        {address && (
          <Pressable
            onPress={() => void copyAddress()}
            accessibilityRole="button"
            accessibilityLabel="Copy full wallet address"
            className="min-h-[44px] shrink-0 flex-row items-center gap-1.5 rounded-lg px-2 active:bg-[#DDF3EF]"
          >
            <Ionicons
              name={currentFeedback?.copied ? "checkmark" : "copy-outline"}
              size={16}
              color="#00675F"
            />
            <Text className="text-xs font-sansSemibold text-[#00675F]">
              {currentFeedback?.copied ? "Copied" : "Copy"}
            </Text>
          </Pressable>
        )}
      </View>

      {currentFeedback && (
        <Text
          accessibilityLiveRegion="polite"
          className={`text-xs font-sans ${
            currentFeedback.copied ? "text-[#00675F]" : "text-[#B42318]"
          }`}
        >
          {currentFeedback.copied
            ? "Full wallet address copied."
            : "Could not copy the address. Try again."}
        </Text>
      )}
    </View>
  );
}

export function TrustProfile({ profile }: { profile?: ProfileData }) {
  const { user, token, walletAddress, logout } = useAuth();
  const [tab, setTab] = useState<ProfileTab>("Trust Passport");
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreements, setAgreements] = useState<AgreementSummary[]>([]);

  useEffect(() => {
    if (!token) {
      setAgreements([]);
      return;
    }
    let mounted = true;
    agreementsApi
      .list(token)
      .then((rows) => {
        if (mounted) setAgreements(rows);
      })
      .catch(() => {
        if (mounted) setAgreements([]);
      });
    return () => {
      mounted = false;
    };
  }, [token]);

  const wallet =
    user?.wallets.find((entry) => entry.address === walletAddress) ??
    user?.wallets[0];
  const address = wallet?.address ?? walletAddress ?? undefined;
  const realName = user?.display_name ?? user?.username ?? "";
  const name = profile?.displayName?.trim() || realName.trim() || "Trust profile";
  const initials = (profile?.displayName?.trim() || realName)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
  const score = profile?.trustScore;
  const scoreAvailable =
    typeof score === "number" && Number.isFinite(score) && score >= 0 && score <= 100;

  async function signOut() {
    if (signingOut) return;

    setSigningOut(true);
    setError(null);

    try {
      await logout();
      router.replace("/login");
    } catch {
      setError("Could not sign out. Try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-[#F5F8FA]"
      contentContainerClassName="grow"
    >
      <View className="mx-auto w-full max-w-[1100px] px-4 pb-8 pt-4 sm:px-8">
        <View className="rounded-2xl bg-white shadow-md">
          <View className="relative h-24 overflow-hidden rounded-t-2xl bg-[#062B35] sm:h-32">
            <View
              pointerEvents="none"
              className="absolute -right-16 -top-24 h-56 w-[380px] rotate-[-12deg] rounded-full bg-[#0A5158]"
            />
            <View
              pointerEvents="none"
              className="absolute -right-20 -top-28 h-56 w-[330px] rotate-[-12deg] rounded-full bg-[#11716F]"
            />
          </View>

          <View className="-mt-7 flex-row flex-wrap items-end justify-between gap-3 px-4 pb-5 sm:px-6">
            <View className="min-w-0 flex-1 flex-row items-end gap-3">
              <View className="h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full border-4 border-white bg-[#0A2232]">
                {initials ? (
                  <Text className="text-lg font-sansSemibold text-white">
                    {initials}
                  </Text>
                ) : (
                  <Ionicons name="person-outline" size={24} color="#FFFFFF" />
                )}
              </View>

              <View className="min-w-0 flex-1 gap-1 pb-1">
                <Text
                  accessibilityRole="header"
                  className="text-xl font-sansSemibold tracking-tight text-[#10202D]"
                >
                  {name}
                </Text>
                {(profile?.username ?? user?.username) && (
                  <Text className={mutedClass}>
                    @{(profile?.username ?? user?.username ?? "").replace(/^@/, "")}
                  </Text>
                )}
              </View>
            </View>

            <Link href="/settings" asChild>
              <Pressable
                accessibilityRole="link"
                className="min-h-[44px] shrink-0 justify-center rounded-xl bg-white px-4 shadow-sm active:bg-[#F0F6F6]"
              >
                <Text className="text-sm font-sansSemibold text-[#10202D]">
                  Settings
                </Text>
              </Pressable>
            </Link>
          </View>

          <View className="flex-row flex-wrap items-center gap-5 px-4 pb-5 sm:px-6">
            <View className="gap-1">
              <Text className={headingClass}>Trust Score</Text>
              <Text className="text-[30px] font-sansSemibold leading-9 text-[#10202D]">
                {scoreAvailable ? `${score}%` : "—"}
              </Text>
            </View>

            <View className="flex-1 flex-row flex-wrap gap-3">
              <Metric
                label="Completed Deals"
                value={profile?.completedDeals ?? agreements.filter((a) => a.status === "completed").length}
              />
              <Metric
                label="Active Agreements"
                value={profile?.activeAgreements ?? agreements.filter((a) => a.status === "active" || a.status === "pending_acceptance").length}
              />
              <Metric
                label="Disputes"
                value={profile?.disputes ?? agreements.filter((a) => a.status === "disputed").length}
              />
            </View>
          </View>
        </View>

        <View className="mt-4 border-b border-[#E2EBEE]">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="grow"
          >
            <View
              accessibilityRole="tablist"
              className="grow flex-row justify-center gap-2 sm:gap-5"
            >
              {tabs.map((item) => {
                const selected = item === tab;

                return (
                  <Pressable
                    key={item}
                    onPress={() => setTab(item)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    className={`min-h-[44px] shrink-0 justify-center border-b-2 px-3 ${
                      selected ? "border-[#008577]" : "border-transparent"
                    }`}
                  >
                    <Text
                      className={`text-sm font-sansSemibold ${
                        selected ? "text-[#00675F]" : "text-[#475C69]"
                      }`}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>

        <View className="mt-4 gap-4">
          {tab === "Trust Passport" && (
            <View className="gap-4 lg:flex-row lg:items-start">
              <View className={`min-w-0 flex-1 gap-4 ${cardClass}`}>
                <Text className={headingClass}>Verification</Text>

                <View>
                  <VerificationRow
                    label="Identity Verification"
                    verified={profile?.identityVerified}
                  />
                  <VerificationRow
                    label="Wallet Verification"
                    verified={profile?.walletVerified}
                  />
                  <VerificationRow
                    label="Email Verification"
                    verified={profile?.emailVerified}
                  />
                </View>

                <View className="gap-3 border-t border-[#E7EFF0] pt-4">
                  <WalletAddressRow address={address} />

                  <View className="flex-row flex-wrap gap-x-6 gap-y-2">
                    <Text className={bodyClass}>
                      Network · {wallet?.network ?? "Unavailable"}
                    </Text>
                    <Text className={bodyClass}>
                      User ID · {user?.id ? shortAddress(user.id, 8) : "—"}
                    </Text>
                  </View>

                  <Text className={mutedClass}>
                    Wallet verification confirms control of a wallet. Legal
                    identity verification is a separate check.
                  </Text>
                </View>
              </View>

              <View className="gap-2 rounded-2xl bg-[#DFF5F2] p-5 lg:w-[280px]">
                <Text className={headingClass}>Build stronger trust</Text>
                <Text className={bodyClass}>
                  Complete agreements and keep a record of your transactions
                  on TrustLink.
                </Text>

                <Link href="/agreements" asChild>
                  <Pressable
                    accessibilityRole="link"
                    className="mt-2 min-h-[44px] items-center justify-center rounded-xl bg-[#00675F] px-4 active:bg-[#004B46]"
                  >
                    <Text className="text-sm font-sansSemibold text-white">
                      View Agreements
                    </Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          )}

          {tab === "Transaction History" && (
            <View className={`gap-3 ${cardClass}`}>
              <Text className={headingClass}>Transaction History</Text>
              {profile?.transactions?.length ? (
                profile.transactions.map((transaction) => (
                  <View key={transaction.id} className="gap-1 py-2">
                    <Text className="text-sm font-sansSemibold text-[#10202D]">
                      {transaction.title}
                    </Text>
                    <Text className={bodyClass}>{transaction.description}</Text>
                  </View>
                ))
              ) : (
                <Text className={bodyClass}>
                  No transaction history to display.
                </Text>
              )}
            </View>
          )}

          {tab === "Reputation" && (
            <View className={`gap-2 ${cardClass}`}>
              <Text className={headingClass}>Reputation</Text>
              <Text className={bodyClass}>
                {scoreAvailable
                  ? `Your current Trust Score is ${score}%.`
                  : "Your Trust Score is unavailable."}
              </Text>
            </View>
          )}

          {error && (
            <Text accessibilityRole="alert" className="text-sm font-sans text-[#B42318]">
              {error}
            </Text>
          )}

          <Pressable
            onPress={() => void signOut()}
            disabled={signingOut}
            accessibilityRole="button"
            accessibilityState={{ disabled: signingOut, busy: signingOut }}
            className="min-h-[44px] flex-row items-center gap-2 self-start rounded-xl bg-white px-4 shadow-sm active:bg-[#EAF3F3] disabled:opacity-60"
          >
            <Ionicons name="log-out-outline" size={17} color="#475C69" />
            <Text className="text-sm font-sansSemibold text-[#10202D]">
              {signingOut ? "Signing out…" : "Sign out"}
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

export default function ProfileScreen() {
  return <TrustProfile />;
}