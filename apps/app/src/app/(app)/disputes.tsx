import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Link, router, type Href } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { useAuth } from "@/lib/auth";

type DisputeStatus = "pending" | "resolved";

export type Dispute = {
  id: string;
  title: string;
  counterparty: string;
  openedAt: string;
  summary: string;
  status: DisputeStatus;
  detailsHref?: Href | undefined;
};

type DisputesScreenProps = {
  disputes: readonly Dispute[];
  userName?: string | undefined;
  onOpenDispute: () => void;
  onNotifications?: (() => void) | undefined;
  preview?: boolean | undefined;
};

const statusStyles = {
  pending: {
    label: "Pending",
    badge: "bg-[#FFEAC0]",
    text: "text-[#80490A]",
    icon: "document-lock-outline",
    iconColor: "#5938A8",
    iconBackground: "bg-[#E6D8FF]",
  },
  resolved: {
    label: "Resolved",
    badge: "bg-[#C5F4DA]",
    text: "text-[#075E40]",
    icon: "person-circle-outline",
    iconColor: "#007652",
    iconBackground: "bg-[#CEF5E4]",
  },
} as const;

function goBack() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace("/overview");
  }
}

function DisputesTopBar({
  userName,
  onNotifications,
}: Pick<DisputesScreenProps, "userName" | "onNotifications">) {
  const initials = Array.from(userName?.trim() ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <View className="flex-row items-center justify-between gap-3">
      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        className="min-h-[44px] flex-row items-center gap-2"
      >
        <Ionicons name="arrow-back" size={16} color="#10202D" />
        <Text className="text-sm font-sansSemibold text-[#10202D]">
          Back
        </Text>
      </Pressable>

      <View className="flex-row items-center gap-2">
        <Pressable
          onPress={onNotifications}
          disabled={!onNotifications}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          accessibilityState={{ disabled: !onNotifications }}
          className="h-11 w-11 items-center justify-center rounded-full active:bg-[#E7F2F3]"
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
  );
}

function DisputeCard({ dispute }: { dispute: Dispute }) {
  const [expanded, setExpanded] = useState(false);
  const style = statusStyles[dispute.status];
  const pending = dispute.status === "pending";

  function detailsLabel() {
    if (!pending) return "View resolved dispute";
    return expanded ? "Hide Details" : "View Details";
  }

  const detailsContent = (
    <>
      {pending && (
        <Text className="text-xs font-sansSemibold text-[#00675F]">
          {detailsLabel()}
        </Text>
      )}
      <Ionicons
        name={
          dispute.detailsHref
            ? "arrow-forward"
            : expanded
              ? "chevron-up"
              : "chevron-forward"
        }
        size={15}
        color={pending ? "#00675F" : "#526574"}
      />
    </>
  );

  const detailsClass =
    "min-h-[44px] flex-row items-center gap-1.5 self-end rounded-lg px-2 active:bg-[#E9F6F3]";

  return (
    <View className="gap-3 rounded-2xl bg-white p-4 shadow-sm sm:p-5">
      <View className="flex-row items-start gap-3">
        <View
          className={`h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.iconBackground}`}
        >
          <Ionicons name={style.icon} size={23} color={style.iconColor} />
        </View>

        <View className="min-w-0 flex-1 gap-1">
          <Text className="text-sm font-sansSemibold leading-5 text-[#10202D] sm:text-base">
            {dispute.title}
          </Text>

          <Text className="text-xs font-sans leading-4 text-[#526574]">
            {dispute.counterparty} · {dispute.openedAt}
          </Text>
        </View>

        <View className={`shrink-0 rounded-full px-3 py-1.5 ${style.badge}`}>
          <Text className={`text-xs font-sansSemibold ${style.text}`}>
            {style.label}
          </Text>
        </View>
      </View>

      <View className="ml-14 flex-row flex-wrap items-center justify-between gap-x-2">
        <Text className="min-w-[130px] flex-1 text-sm font-sans leading-5 text-[#475C69]">
          {dispute.summary}
        </Text>

        {dispute.detailsHref ? (
          <Link href={dispute.detailsHref} asChild>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`View details for ${dispute.title}`}
              className={detailsClass}
            >
              {detailsContent}
            </Pressable>
          </Link>
        ) : (
          <Pressable
            onPress={() => setExpanded((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={
              expanded
                ? `Hide case summary for ${dispute.title}`
                : `Show case summary for ${dispute.title}`
            }
            accessibilityState={{ expanded }}
            className={detailsClass}
          >
            {detailsContent}
          </Pressable>
        )}
      </View>

      {expanded && !dispute.detailsHref && (
        <View className="ml-14 gap-1 rounded-xl bg-[#F4F9F8] p-3">
          <Text className="text-xs font-sansSemibold text-[#10202D]">
            Case summary
          </Text>
          <Text className="text-xs font-sans leading-4 text-[#475C69]">
            Opened {dispute.openedAt} with {dispute.counterparty}.
          </Text>
          <Text className="text-xs font-sans leading-4 text-[#475C69]">
            Status: {style.label}
          </Text>
        </View>
      )}
    </View>
  );
}

export function DisputesScreen({
  disputes,
  userName,
  onOpenDispute,
  onNotifications,
  preview = false,
}: DisputesScreenProps) {
  return (
    <ScrollView
      className="flex-1 bg-[#F5F8FA]"
      contentContainerClassName="grow"
    >
      <View className="mx-auto w-full max-w-[1040px] gap-5 px-4 pb-8 pt-2 sm:px-8">
        <DisputesTopBar
          userName={userName}
          onNotifications={onNotifications}
        />

        <View className="flex-row flex-wrap items-start justify-between gap-3">
          <View className="min-w-[160px] flex-1 gap-1">
            <Text
              accessibilityRole="header"
              className="text-[28px] font-sansSemibold leading-8 tracking-tight text-[#10202D]"
            >
              Disputes
            </Text>

            <Text className="text-sm font-sans leading-5 text-[#475C69]">
              Resolve issues fairly and transparently.
            </Text>
          </View>

          <Pressable
            onPress={onOpenDispute}
            accessibilityRole="button"
            className="min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-[#00675F] px-5 active:bg-[#004B46]"
          >
            <Text className="text-sm font-sansSemibold text-white">
              Open Dispute
            </Text>
          </Pressable>
        </View>

        {preview && (
          <Text className="text-xs font-sans text-[#526574]">
            Sample disputes
          </Text>
        )}

        <View className="gap-4">
          {disputes.length > 0 ? (
            disputes.map((dispute) => (
              <DisputeCard key={dispute.id} dispute={dispute} />
            ))
          ) : (
            <View className="items-start gap-2 rounded-2xl bg-white p-5 shadow-sm">
              <Ionicons name="checkmark-circle-outline" size={24} color="#008577" />
              <Text className="text-sm font-sansSemibold text-[#10202D]">
                No disputes yet
              </Text>
              <Text className="text-sm font-sans leading-5 text-[#475C69]">
                Disputes you open or are involved in will appear here.
              </Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

export default function DisputesRoute() {
  const { user } = useAuth();
  const userName = user?.display_name ?? user?.username ?? undefined;

  return (
    <DisputesScreen
      disputes={[]}
      userName={userName}
      onOpenDispute={() => router.push("/agreements")}
    />
  );
}