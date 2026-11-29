

import { useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { ApiError, authApi } from "@/lib/api";
import { isProfileComplete, useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { isMobileWalletSupported, mobileWalletChallenge } from "@/lib/mwa";
import { isPollarConfigured, signInWithPollarEmail } from "@/lib/pollar";
import { useSolanaWallet } from "@/lib/solana-wallet";
import { WalletReadyState } from "@solana/wallet-adapter-base";

const desktopArtwork = require("../public/Faceted teal shield with orbital rings.png");
const mobileArtwork = require("../public/Glossy T shield over deep teal space.png");
const logoMark = require("../public/TrustLink Teal Shield Logo (1).png");

const features = [
  { label: "Verified counterparties", icon: "shield-checkmark-outline" },
  { label: "Milestone escrow", icon: "lock-closed-outline" },
  { label: "Clear transaction records", icon: "stats-chart-outline" },
] as const;

const wallets = [
  {
    name: "Phantom",
    icon: "game-controller",
    badge: "bg-[#8B78EC]",
    color: "#FFFFFF",
  },
  {
    name: "Solflare",
    icon: "sunny",
    badge: "bg-[#FFF1E2]",
    color: "#E96F10",
  },
] as const;

type WalletName = (typeof wallets)[number]["name"];

type WalletCardProps = {
  busy: boolean;
  connectingWallet: string | null;
  error: string | null;
  adapterWalletName?: string | null;
  adapterWallets?: { name: string; readyState: WalletReadyState }[];
  adapterConnected: boolean;
  onLogin: () => Promise<void>;
  onAdapterLogin: (walletName: WalletName) => Promise<void>;
  onMobileWallet?: (() => Promise<void>) | undefined;
  onPollar?: (() => Promise<void>) | undefined;
  compact?: boolean;
};

function BrandLogo() {
  return (
          <Image
        source={logoMark}
        resizeMode="contain"
        style={{ height: 30, width: 96, alignSelf: "flex-start" }}
        accessible
        accessibilityLabel="TrustLink"
      />
  );
}

function BrandCopy({ centered = false }: { centered?: boolean }) {
  return (
    <View className={centered ? "items-center gap-2" : "gap-3"}>
      <Text
        accessibilityRole="header"
        className={
          centered
            ? "text-center text-[24px] font-sansBold leading-[28px] tracking-tight text-white"
            : "text-[40px] font-sansBold leading-[46px] text-white"
        }
      >
        Trade with confidence.{"\n"}
        <Text className="text-[#44E2CB]">Every deal protected.</Text>
      </Text>

      <Text
        className={
          centered
            ? "max-w-[270px] text-center text-[13px] font-sans leading-[18px] text-[#D8EBED]"
            : "max-w-[370px] text-base font-sans leading-6 text-[#C3D7DB]"
        }
      >
        Agreements, escrow and trust tools that help both sides move forward.
      </Text>
    </View>
  );
}

function FeatureStrip({ compact = false }: { compact?: boolean }) {
  return (
    <View
      className={
        compact
          ? "mx-auto w-full max-w-[360px] flex-row items-start gap-2"
          : "max-w-[560px] flex-row items-start gap-3"
      }
    >
      {features.map((feature) => (
        <View
          key={feature.label}
          className="min-w-0 flex-1 flex-row items-start gap-1.5"
        >
          <Ionicons
            name={feature.icon}
            size={compact ? 15 : 24}
            color="#44E2CB"
          />
          <Text
            className={
              compact
                ? "min-w-0 flex-1 text-[10px] font-sansMedium leading-[13px] text-[#E2F2F3]"
                : "min-w-0 flex-1 text-sm font-sans leading-[18px] text-[#E2F2F3]"
            }
          >
            {feature.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

function WalletCard({
  busy,
  connectingWallet,
  error,
  adapterWalletName,
  adapterWallets = [],
  adapterConnected,
  onLogin,
  onAdapterLogin,
  onMobileWallet,
  onPollar,
  compact = false,
}: WalletCardProps) {
  const signing = busy && !connectingWallet;
  const actionLabel = signing
    ? "Waiting for signature…"
    : adapterConnected && adapterWalletName
      ? `Sign in with ${adapterWalletName}`
      : "Continue with development wallet";

  const detectedFor = (name: string) =>
    adapterWallets.some(
      (w) =>
        w.name === name && w.readyState !== WalletReadyState.NotDetected,
    );

  return (
    <View
      className={
        compact
          ? "w-full gap-3 rounded-2xl bg-[#FAFDFD] p-4 shadow-md"
          : "w-full gap-4 rounded-[20px] border border-[#E5EBEA] bg-white p-5 shadow-sm"
      }
    >
      <View
        className={compact ? "items-center" : "flex-row items-center gap-3"}
      >
        {!compact && (
          <Ionicons name="wallet-outline" size={22} color="#173A45" />
        )}
        <Text
          accessibilityRole="header"
          className="text-[15px] font-sansBold text-[#10202D]"
        >
          {compact ? "Connect your wallet" : "Connect your Solana wallet"}
        </Text>
      </View>

      <View className="gap-2">
        {Platform.OS === "web" &&
          wallets.map((wallet) => {
            // Solflare keeps a path for returning users: its button only
            // renders when the extension is actually detected. Agreements
            // are bound to the wallet address, so signing in with the same
            // Solflare wallet lands on the same account and agreements.
            if (wallet.name === "Solflare" && !detectedFor(wallet.name)) {
              return null;
            }
            const selected =
            adapterConnected && adapterWalletName === wallet.name;
          const connecting = connectingWallet === wallet.name;
          const detected = detectedFor(wallet.name);

          return (
            <Pressable
              key={wallet.name}
              onPress={() => void onAdapterLogin(wallet.name)}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel={wallet.name}
              accessibilityState={{ disabled: busy, selected, busy: connecting }}
              className={`flex-row items-center gap-2.5 rounded-xl border bg-white px-3 active:bg-[#EFF8F6] ${
                compact ? "min-h-[44px]" : "min-h-[52px]"
              } ${selected ? "border-[#65C8B7]" : "border-[#E8EDEC]"}`}
            >
              <View
                className={`h-7 w-7 shrink-0 items-center justify-center rounded-full ${wallet.badge}`}
              >
                <Ionicons name={wallet.icon} size={17} color={wallet.color} />
              </View>

              <View className="min-w-0 flex-1">
                <Text
                  className={`text-sm font-sansSemibold text-[#10202D] ${
                    compact ? "text-center" : ""
                  }`}
                >
                  {connecting ? `Connecting ${wallet.name}…` : wallet.name}
                </Text>
                {!detected && !connecting && (
                  <Text className="text-[10px] font-sans text-[#8A6D3B]">
                    Extension not detected
                  </Text>
                )}
              </View>

              {connecting ? (
                <ActivityIndicator size="small" color="#00675F" />
              ) : (
                <Ionicons
                  name={selected ? "checkmark" : "arrow-forward"}
                  size={16}
                  color={selected ? "#00675F" : "#526472"}
                />
              )}
            </Pressable>
          );
        })}
      </View>

      {isMobileWalletSupported() && onMobileWallet && (
        <Pressable
          onPress={() => void onMobileWallet()}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Connect mobile wallet"
          className={`flex-row items-center gap-2.5 rounded-xl border border-[#E8EDEC] bg-white px-3 active:bg-[#EFF8F6] ${
            compact ? "min-h-[44px]" : "min-h-[52px]"
          }`}
        >
          <View className="h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0B3D91]">
            <Ionicons name="phone-portrait" size={17} color="#FFFFFF" />
          </View>
          <View className="min-w-0 flex-1">
            <Text className="text-sm font-sansSemibold text-[#10202D]">
              Connect mobile wallet
            </Text>
            <Text className="text-[10px] font-sans text-[#667A86]">
              Seed Vault, Phantom, Solflare & more
            </Text>
          </View>
          {connectingWallet === "__mwa" ? (
            <ActivityIndicator size="small" color="#00675F" />
          ) : (
            <Ionicons name="arrow-forward" size={16} color="#526472" />
          )}
        </Pressable>
      )}

      {isPollarConfigured() && onPollar && (
        <Pressable
          onPress={() => void onPollar()}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Continue with email"
          className={`flex-row items-center gap-2.5 rounded-xl border border-[#E8EDEC] bg-white px-3 active:bg-[#EFF8F6] ${
            compact ? "min-h-[44px]" : "min-h-[52px]"
          }`}
        >
          <View className="h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#10202D]">
            <Ionicons name="mail" size={16} color="#FFFFFF" />
          </View>
          <View className="min-w-0 flex-1">
            <Text className="text-sm font-sansSemibold text-[#10202D]">
              Continue with email
            </Text>
            <Text className="text-[10px] font-sans text-[#667A86]">
              Powered by Pollar
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={16} color="#526472" />
        </Pressable>
      )}

      {error && (
        <Text
          accessibilityRole="alert"
          className="text-xs font-sans leading-4 text-[#B42318]"
        >
          {error}
        </Text>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: busy, busy: signing }}
        disabled={busy}
        onPress={() => void onLogin()}
        className="min-h-[44px] flex-row items-center justify-center gap-2 rounded-xl bg-[#005758] px-3 py-2 active:bg-[#003B3A] disabled:opacity-70"
      >
        {signing && <ActivityIndicator size="small" color="#FFFFFF" />}
        <Text className="shrink text-center text-sm font-sansSemibold text-white">
          {actionLabel}
        </Text>
      </Pressable>

      <View className="flex-row items-center gap-2">
        <View className="h-px flex-1 bg-[#E5EBEA]" />
        <Text className="text-[11px] font-sans text-[#526472]">or</Text>
        <View className="h-px flex-1 bg-[#E5EBEA]" />
      </View>

      <View className="flex-row items-start justify-center gap-1.5">
        <Ionicons
          name="shield-checkmark-outline"
          size={14}
          color="#00675F"
        />
        <Text className="shrink text-center text-[11px] font-sans leading-[15px] text-[#526472]">
          Wallets open a signature popup. The development wallet signs
          silently for testing — your recovery phrase is never requested.
        </Text>
      </View>
    </View>
  );
}

function MobileLoginLayout(props: WalletCardProps) {
  return (
    <View className="relative mx-auto w-full max-w-[480px] grow overflow-hidden rounded-[22px] bg-[#041F28]">
      <Image
        source={mobileArtwork}
        resizeMode="cover"
        accessible={false}
        className="absolute inset-0 h-full w-full"
      />

      <View className="px-4 pb-5 pt-5">
        <View className="px-1">
          <BrandLogo />
        </View>

        <View className="h-[140px] sm:h-[172px]" />

        <View className="mx-auto w-full max-w-[360px]">
          <BrandCopy centered />

          <View className="mt-5">
            <WalletCard {...props} compact />
          </View>

          <View className="mt-5">
            <FeatureStrip compact />
          </View>
        </View>
      </View>
    </View>
  );
}

function DesktopLoginLayout(props: WalletCardProps) {
  return (
    <View className="min-h-[720px] grow flex-row">
      <View className="relative w-[56.5%] justify-between overflow-hidden bg-[#041F28] px-10 pb-14 pt-8">
        <Image
          source={desktopArtwork}
          resizeMode="cover"
          accessible={false}
          className="absolute inset-0 h-full w-full"
        />

        <BrandLogo />

        <View className="gap-7">
          <BrandCopy />
          <FeatureStrip />
        </View>
      </View>

      <View className="relative flex-1 items-center justify-center overflow-hidden bg-white px-6 py-10">
        <View
          pointerEvents="none"
          className="absolute -left-[160px] -top-[165px] h-[250px] w-[250px] rounded-full bg-[#E8F5F3]"
        />
        <View
          pointerEvents="none"
          className="absolute -bottom-[145px] -right-[125px] h-[250px] w-[250px] rounded-full bg-[#E8F5F3]"
        />

        <View className="w-full max-w-[420px] gap-7">
          <View className="items-center gap-3">
            <View className="flex-row items-center gap-2">
              <Ionicons name="shield-checkmark" size={40} color="#00675F" />
              <Text className="text-[30px] font-sansBold text-[#0E1925]">
                TrustLink
              </Text>
            </View>

            <Text
              accessibilityRole="header"
              className="text-center text-[30px] font-sansBold leading-9 text-[#0E1925]"
            >
              Welcome to <Text className="text-[#00675F]">TrustLink</Text>
            </Text>

            <Text className="text-center text-sm font-sans leading-5 text-[#526472]">
              Connect your wallet to access your secure workspace.
            </Text>
          </View>

          <WalletCard {...props} />

          <View className="items-center gap-4">
            <View className="flex-row items-center gap-3">
              <Text className="text-xs font-sansSemibold text-[#00675F]">
                Terms
              </Text>
              <View className="h-3 w-px bg-[#A9C0C0]" />
              <Text className="text-xs font-sansSemibold text-[#00675F]">
                Privacy
              </Text>
            </View>

            <View className="flex-row items-center gap-3">
              <View className="h-px flex-1 bg-[#D5E2E2]" />
              <Ionicons name="shield-checkmark" size={17} color="#00675F" />
              <Text className="text-xs font-sansMedium text-[#425765]">
                Built for safer transactions
              </Text>
              <View className="h-px flex-1 bg-[#D5E2E2]" />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function safeNextPath(next: string | string[] | undefined): string | null {
  const value = Array.isArray(next) ? next[0] : next;
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export default function LoginScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 1024;
  const { login, loginWithSignature } = useAuth();
  const solana = useSolanaWallet();
  const params = useLocalSearchParams<{ next?: string }>();
  const nextPath = safeNextPath(params.next);

  const destinationFor = (complete: boolean) =>
    complete
      ? (nextPath ?? "/overview")
      : {
          pathname: "/onboarding" as const,
          params: nextPath ? { next: nextPath } : {},
        };

  const { toast } = useToast();
  const requestInProgress = useRef(false);
  const [busy, setBusy] = useState(false);
  const [connectingWallet, setConnectingWallet] = useState<string | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  async function onLogin() {
    if (requestInProgress.current) return;

    requestInProgress.current = true;
    setBusy(true);
    setError(null);

    try {
      if (!solana.connected) {
        const user = await login();
        toast(`Welcome back${user?.display_name ? `, ${user.display_name.split(" ")[0]}` : ""}!`, "success");
        router.replace(destinationFor(isProfileComplete(user)));
        return;
      }

      if (!solana.address) {
        throw new Error("The connected wallet address is unavailable.");
      }

      const challenge = await authApi.challenge(solana.address);
      const signature = await solana.signMessage(challenge.message);
      const user = await loginWithSignature(challenge.challenge_id, signature);

      toast(`Signed in${user?.display_name ? ` as ${user.display_name.split(" ")[0]}` : ""}!`, "success");
      router.replace(destinationFor(isProfileComplete(user)));
    } catch (cause) {
      const msg =
        cause instanceof ApiError
          ? `${cause.code}: ${cause.message}`
          : cause instanceof Error
            ? cause.message
            : "Sign in failed. Please try again.";
      toast(msg, "error");
      setError(msg);
    } finally {
      requestInProgress.current = false;
      setBusy(false);
    }
  }

  async function onMobileWallet() {
    if (requestInProgress.current) return;

    requestInProgress.current = true;
    setBusy(true);
    setConnectingWallet("__mwa");
    setError(null);

    try {
      const session = await mobileWalletChallenge();
      const user = await loginWithSignature(
        session.challengeId,
        session.signature,
      );
      toast(`Signed in${user?.display_name ? ` as ${user.display_name.split(" ")[0]}` : ""}!`, "success");
      router.replace(destinationFor(isProfileComplete(user)));
    } catch (cause) {
      const msg =
        cause instanceof Error
          ? cause.message
          : "Mobile wallet sign-in failed. Please try again.";
      toast(msg, "error");
      setError(msg);
    } finally {
      requestInProgress.current = false;
      setConnectingWallet(null);
      setBusy(false);
    }
  }

  async function onPollar() {
    if (requestInProgress.current) return;

    requestInProgress.current = true;
    setBusy(true);
    setError(null);

    try {
      await signInWithPollarEmail();
      toast("Check your email for the sign-in code.", "info");
    } catch (cause) {
      const msg =
        cause instanceof Error
          ? cause.message
          : "Email sign-in failed. Please try again.";
      toast(msg, "error");
      setError(msg);
    } finally {
      requestInProgress.current = false;
      setBusy(false);
    }
  }

  async function onAdapterLogin(walletName: WalletName) {
    if (requestInProgress.current) return;

    if (solana.walletName === walletName && solana.connected) {
      await onLogin();
      return;
    }

    requestInProgress.current = true;
    setBusy(true);
    setConnectingWallet(walletName);
    setError(null);

    try {
      await solana.connect(walletName);
    } catch (cause) {
      const msg =
        cause instanceof Error
          ? cause.message
          : "Wallet connection failed. Please try again.";
      toast(msg, "error");
      setError(msg);
    } finally {
      requestInProgress.current = false;
      setConnectingWallet(null);
      setBusy(false);
    }
  }

  const walletProps: WalletCardProps = {
    busy,
    connectingWallet,
    error,
    adapterWalletName: solana.walletName,
    adapterWallets: solana.wallets,
    adapterConnected: solana.connected,
    onLogin,
    onAdapterLogin,
    onMobileWallet,
    onPollar,
  };

  return (
    <ScrollView
      className={desktop ? "flex-1 bg-white" : "flex-1 bg-[#082D36]"}
      contentContainerClassName={desktop ? "grow" : "grow px-[10px] py-2"}
      keyboardShouldPersistTaps="handled"
    >
      {desktop ? (
        <DesktopLoginLayout {...walletProps} />
      ) : (
        <MobileLoginLayout {...walletProps} />
      )}
    </ScrollView>
  );
}