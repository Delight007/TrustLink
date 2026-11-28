import { useRef, useState, type ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";

import { authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { shortAddress } from "@/lib/format";
import {
  Image,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

const securityArtwork = require("../../public/Glowing Teal Shield with Lock.png");

const sections = [
  { id: "account", label: "Account", icon: "person-outline" },
  { id: "security", label: "Security", icon: "lock-closed-outline" },
  { id: "notifications", label: "Notifications", icon: "notifications-outline" },
  { id: "wallet", label: "Wallet", icon: "wallet-outline" },
  { id: "appearance", label: "Appearance", icon: "color-palette-outline" },
  { id: "privacy", label: "Privacy", icon: "shield-outline" },
] as const;

type Section = (typeof sections)[number]["id"];
type AdditionalSection = Exclude<Section, "account" | "security">;

export type AccountSettings = {
  displayName: string;
  username: string;
};

type SettingsProps = {
  account?: AccountSettings | undefined;
  twoFactorEnabled?: boolean | undefined;
  onUpdateProfile?:
    | ((account: AccountSettings) => Promise<AccountSettings>)
    | undefined;
  onChangeTwoFactor?: ((enabled: boolean) => Promise<boolean>) | undefined;
  onNotifications?: (() => void) | undefined;
  additionalSections?: Partial<Record<AdditionalSection, ReactNode>> | undefined;
};

const cardClass = "gap-4 rounded-2xl bg-white p-4 shadow-md sm:p-5";
const titleClass = "text-base font-sansSemibold text-[#10202D]";
const bodyClass = "text-sm font-sans leading-5 text-[#475C69]";
const emptyAccount: AccountSettings = { displayName: "", username: "" };

function SettingsField({
  label,
  value,
  onChangeText,
  editable,
  placeholder,
  autoCapitalize = "words",
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  editable: boolean;
  placeholder?: string | undefined;
  autoCapitalize?: "none" | "words" | "sentences" | "characters" | undefined;
}) {
  return (
    <View className="gap-1">
      <Text className="text-sm font-sansSemibold text-[#10202D]">
        {label}
      </Text>

      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        keyboardType="default"
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        placeholder={placeholder ?? "Enter value"}
        placeholderTextColor="#647784"
        className="min-h-[44px] rounded-xl border border-[#E6EDF0] bg-[#F8FAFB] px-3 text-sm font-sans text-[#10202D] focus:border-[#008577]"
      />
    </View>
  );
}

function SecurityArtwork() {
  return (
    <View className="w-full max-w-[320px] self-center xl:w-[240px] xl:shrink-0 xl:self-start">
      <View
        className="relative overflow-hidden rounded-2xl bg-[#DFF5F3]"
        style={{ aspectRatio: 2 / 3 }}
      >
        <Image
          source={securityArtwork}
          resizeMode="contain"
          accessible={false}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: "100%",
            height: "100%",
          }}
        />

        <View className="absolute inset-x-4 bottom-[12%] items-center gap-2">
          <Text className="max-w-[180px] text-center text-xl font-sansSemibold leading-6 text-[#10202D]">
            Your security is our priority
          </Text>
          <Text className="max-w-[210px] text-center text-xs font-sans leading-4 text-[#344C5D]">
            Manage your account security and review your protection settings.
          </Text>
        </View>
      </View>
    </View>
  );
}

export function SettingsScreen({
  account = emptyAccount,
  twoFactorEnabled,
  onUpdateProfile,
  onChangeTwoFactor,
  onNotifications,
  additionalSections,
}: SettingsProps) {
  const [section, setSection] = useState<Section>("account");
  const [draft, setDraft] = useState<Partial<AccountSettings>>({});
  const [savedAccount, setSavedAccount] = useState<AccountSettings | null>(null);
  const [confirmedTwoFactor, setConfirmedTwoFactor] = useState<boolean>();
  const [savingProfile, setSavingProfile] = useState(false);
  const [updatingSecurity, setUpdatingSecurity] = useState(false);

  const [profileFeedback, setProfileFeedback] = useState<{
    text: string;
    error: boolean;
  } | null>(null);
  const [securityError, setSecurityError] = useState<string | null>(null);

  const profileRequest = useRef(false);
  const securityRequest = useRef(false);

  const currentAccount = savedAccount ?? account;
  const displayName = draft.displayName ?? currentAccount.displayName;
  const username = draft.username ?? currentAccount.username;
  const twoFactor = confirmedTwoFactor ?? twoFactorEnabled;
  const canChangeTwoFactor = !!onChangeTwoFactor && typeof twoFactor === "boolean";

  const initials = currentAccount.displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  const hasEdits =
    displayName.trim() !== currentAccount.displayName.trim() ||
    username.trim() !== currentAccount.username.trim();

  const canUpdate = Boolean(onUpdateProfile) && hasEdits && !savingProfile;

  function editField(field: keyof AccountSettings, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setProfileFeedback(null);
  }

  async function saveProfile() {
    if (!onUpdateProfile || !hasEdits || profileRequest.current) return;

    const nextAccount = {
      displayName: displayName.trim(),
      username: username.trim().replace(/^@/, ""),
    };

    if (
      !nextAccount.displayName ||
      (nextAccount.username && !/^[a-zA-Z0-9_]{3,30}$/.test(nextAccount.username))
    ) {
      setProfileFeedback({
        text: "Enter a display name. Username is optional: 3–30 letters, numbers or underscores.",
        error: true,
      });
      return;
    }

    profileRequest.current = true;
    setSavingProfile(true);
    setProfileFeedback(null);

    try {
      const updatedAccount = await onUpdateProfile(nextAccount);
      setSavedAccount(updatedAccount);
      setDraft({});
      setProfileFeedback({ text: "Profile updated.", error: false });
    } catch {
      setProfileFeedback({
        text: "Could not update your profile. Try again.",
        error: true,
      });
    } finally {
      profileRequest.current = false;
      setSavingProfile(false);
    }
  }

  async function changeTwoFactor(nextValue: boolean) {
    if (!onChangeTwoFactor || !canChangeTwoFactor || securityRequest.current) return;

    securityRequest.current = true;
    setUpdatingSecurity(true);
    setSecurityError(null);

    try {
      const confirmedValue = await onChangeTwoFactor(nextValue);
      setConfirmedTwoFactor(confirmedValue);
    } catch {
      setSecurityError("Could not update two-factor authentication. Try again.");
    } finally {
      securityRequest.current = false;
      setUpdatingSecurity(false);
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-[#F5F8FA]"
      contentContainerClassName="grow"
      keyboardShouldPersistTaps="handled"
    >
      <View className="mx-auto w-full max-w-[1200px] gap-5 px-4 pb-8 pt-3 sm:px-8">
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 flex-1 gap-1 pt-2">
            <Text
              accessibilityRole="header"
              className="text-[28px] font-sansSemibold leading-8 tracking-tight text-[#10202D]"
            >
              Settings
            </Text>
            <Text className={bodyClass}>
              Manage your account preferences and security.
            </Text>
          </View>

          <View className="shrink-0 flex-row items-center gap-1">
            <Pressable
              onPress={onNotifications}
              disabled={!onNotifications}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              accessibilityState={{ disabled: !onNotifications }}
              className="h-11 w-11 items-center justify-center rounded-full active:bg-[#E8F2F3]"
            >
              <Ionicons name="notifications-outline" size={19} color="#10202D" />
            </Pressable>

            <Link href="/profile" asChild>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Open profile"
                className="min-h-[44px] flex-row items-center gap-1.5"
              >
                <View className="h-8 w-8 items-center justify-center rounded-full bg-[#0A2232]">
                  {initials ? (
                    <Text className="text-xs font-sansSemibold text-white">
                      {initials}
                    </Text>
                  ) : (
                    <Ionicons name="person-outline" size={15} color="#FFFFFF" />
                  )}
                </View>
                <Ionicons name="chevron-down" size={13} color="#10202D" />
              </Pressable>
            </Link>
          </View>
        </View>

        <View className="gap-4 lg:flex-row lg:items-start">
          <View className="flex-row flex-wrap gap-1.5 lg:w-[152px] lg:shrink-0 lg:flex-col">
            {sections.map((item) => {
              const selected = item.id === section;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSection(item.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  className={`min-h-[44px] flex-row items-center gap-2 rounded-xl px-3 ${
                    selected ? "bg-[#DDF5EF]" : "active:bg-[#E8F2F3]"
                  }`}
                >
                  <Ionicons
                    name={item.icon}
                    size={17}
                    color={selected ? "#00675F" : "#475C69"}
                  />
                  <Text
                    className={`text-sm font-sansSemibold ${
                      selected ? "text-[#00675F]" : "text-[#475C69]"
                    }`}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View className="min-w-0 flex-1 gap-4">
            {section === "account" && (
              <View className={cardClass}>
                <Text accessibilityRole="header" className={titleClass}>
                  Account Settings
                </Text>

                <SettingsField
                  label="Display Name"
                  value={displayName}
                  onChangeText={(value) => editField("displayName", value)}
                  editable={!!onUpdateProfile && !savingProfile}
                  placeholder="Display name"
                />

                <SettingsField
                  label="Username"
                  value={username}
                  onChangeText={(value) => editField("username", value)}
                  editable={!!onUpdateProfile && !savingProfile}
                  placeholder="username"
                  autoCapitalize="none"
                />

                {profileFeedback && (
                  <Text
                    accessibilityLiveRegion="polite"
                    className={`text-sm font-sans ${
                      profileFeedback.error ? "text-[#B42318]" : "text-[#00675F]"
                    }`}
                  >
                    {profileFeedback.text}
                  </Text>
                )}

                {!onUpdateProfile && (
                  <Text className="text-xs font-sans text-[#526574]">
                    Profile editing is unavailable.
                  </Text>
                )}

                <Pressable
                  onPress={() => void saveProfile()}
                  disabled={!canUpdate}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !canUpdate, busy: savingProfile }}
                  className="min-h-[44px] justify-center self-end rounded-xl bg-[#00675F] px-4 active:bg-[#004B46] disabled:opacity-50"
                >
                  <Text className="text-sm font-sansSemibold text-white">
                    {savingProfile ? "Updating…" : "Update Profile"}
                  </Text>
                </Pressable>
              </View>
            )}

            {(section === "account" || section === "security") && (
              <View className={cardClass}>
                <Text accessibilityRole="header" className={titleClass}>
                  Security Settings
                </Text>

                <View className="flex-row items-center gap-3">
                  <View className="min-w-0 flex-1 gap-1">
                    <Text className="text-sm font-sansSemibold text-[#10202D]">
                      Two-Factor Authentication
                    </Text>
                    <Text className="text-xs font-sans leading-4 text-[#526574]">
                      {typeof twoFactor === "boolean"
                        ? "Add an extra layer of security to your account."
                        : "Two-factor status is unavailable."}
                    </Text>
                  </View>

                  <Switch
                    value={twoFactor === true}
                    onValueChange={(value) => void changeTwoFactor(value)}
                    disabled={!canChangeTwoFactor || updatingSecurity}
                    accessibilityLabel="Two-factor authentication"
                    trackColor={{ false: "#DCE7EA", true: "#008577" }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                {securityError && (
                  <Text accessibilityRole="alert" className="text-sm font-sans text-[#B42318]">
                    {securityError}
                  </Text>
                )}
              </View>
            )}

            {section !== "account" && section !== "security" && (
              <View className={cardClass}>
                <Text accessibilityRole="header" className={titleClass}>
                  {sections.find((item) => item.id === section)?.label}
                </Text>
                {additionalSections?.[section] ?? (
                  <Text className={bodyClass}>
                    These preferences are currently unavailable.
                  </Text>
                )}
              </View>
            )}
          </View>

          <SecurityArtwork />
        </View>
      </View>
    </ScrollView>
  );
}

export default function SettingsRoute() {
  const { user, token, refreshUser } = useAuth();

  const account: AccountSettings = {
    displayName: user?.display_name ?? "",
    username: user?.username ?? "",
  };

  const walletSections: Partial<Record<AdditionalSection, ReactNode>> = {};
  if (user?.wallets?.length) {
    walletSections.wallet = (
      <View className="gap-3">
        {user.wallets.map((wallet) => (
          <View
            key={`${wallet.network}:${wallet.address}`}
            className="gap-1 rounded-xl border border-[#E6EDF0] bg-[#F8FAFB] p-3"
          >
            <View className="flex-row items-center justify-between gap-2">
              <Text className="text-sm font-sansSemibold text-[#10202D]">
                {wallet.provider ?? "Wallet"}
              </Text>
              <Text className="text-xs font-sansSemibold text-[#006753]">
                {wallet.verified_at ? "Verified" : "Pending"}
              </Text>
            </View>
            <Text className="text-xs font-sans text-[#475C69]">
              {shortAddress(wallet.address, 8)}
            </Text>
            <Text className="text-xs font-sans text-[#526574]">
              {wallet.network}
              {wallet.verified_at
                ? ` · verified ${new Date(wallet.verified_at).toLocaleDateString()}`
                : ""}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  return (
    <SettingsScreen
      account={account}
      onUpdateProfile={
        token
          ? async (next) => {
              const updated = await authApi.updateMe(token, {
                display_name: next.displayName,
                username: next.username,
              });
              await refreshUser();
              return {
                displayName: updated.display_name ?? "",
                username: updated.username ?? "",
              };
            }
          : undefined
      }
      additionalSections={
        Object.keys(walletSections).length > 0 ? walletSections : undefined
      }
    />
  );
}