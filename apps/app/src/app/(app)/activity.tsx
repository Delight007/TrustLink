import { useEffect, useState, type ComponentProps } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { agreementsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui";
import type { AgreementSummary } from "@/lib/types";

const tabs = ["All", "Agreements", "Escrow", "Disputes", "Security"] as const;

type ActivityTab = (typeof tabs)[number];
type ActivityCategory = Exclude<ActivityTab, "All">;
type IconName = ComponentProps<typeof Ionicons>["name"];

export type ActivityEvent = {
  id: string;
  category: ActivityCategory;
  title: string;
  description: string;
  timestamp: string;
  icon?: IconName;
};

const categoryStyle: Record<
  ActivityCategory,
  { icon: IconName; ring: string; fill: string }
> = {
  Agreements: {
    icon: "document-text-outline",
    ring: "bg-[#DBF0FC]",
    fill: "bg-[#087AAC]",
  },
  Escrow: {
    icon: "wallet-outline",
    ring: "bg-[#D8F4F1]",
    fill: "bg-[#007D80]",
  },
  Disputes: {
    icon: "alert-outline",
    ring: "bg-[#FFF0DC]",
    fill: "bg-[#9B5717]",
  },
  Security: {
    icon: "shield-checkmark-outline",
    ring: "bg-[#D8F4EF]",
    fill: "bg-[#007E73]",
  },
};

function ActivityHeader({
  userName,
  onNotifications,
}: {
  userName?: string | undefined;
  onNotifications?: (() => void) | undefined;
}) {
  const initials = Array.from(userName?.trim() ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <View className="gap-1">
      <View className="flex-row items-center justify-end gap-1 sm:gap-3">
        <Pressable
          onPress={onNotifications}
          disabled={!onNotifications}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          accessibilityState={{ disabled: !onNotifications }}
          className="h-11 w-11 items-center justify-center rounded-full active:bg-[#E8F2F3]"
        >
          <Ionicons name="notifications-outline" size={19} color="#142A3B" />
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

            <Ionicons name="chevron-down" size={13} color="#142A3B" />
          </Pressable>
        </Link>
      </View>

      <Text
        accessibilityRole="header"
        className="text-[28px] font-sansSemibold leading-8 tracking-tight text-[#10202D]"
      >
        Activity
      </Text>

      <Text className="text-sm font-sans leading-5 text-[#475C69]">
        Track all important events in your TrustLink journey.
      </Text>
    </View>
  );
}

function ActivityTabs({
  activeTab,
  onChange,
}: {
  activeTab: ActivityTab;
  onChange: (tab: ActivityTab) => void;
}) {
  return (
    <View className="border-b border-[#E2EBEE]">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="flex-row items-center gap-2 sm:gap-5"
      >
        {tabs.map((tab) => {
          const selected = tab === activeTab;

          return (
            <Pressable
              key={tab}
              onPress={() => onChange(tab)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              className={`min-h-[44px] shrink-0 justify-center border-b-2 px-3 ${
                selected ? "border-[#008577]" : "border-transparent"
              }`}
            >
              <Text
                className={`text-xs font-sansSemibold sm:text-sm ${
                  selected ? "text-[#00675F]" : "text-[#475C69]"
                }`}
              >
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function TimelineItem({
  event,
  first,
  last,
}: {
  event: ActivityEvent;
  first: boolean;
  last: boolean;
}) {
  const style = categoryStyle[event.category];

  return (
    <View className="min-h-[96px] flex-row gap-3 sm:gap-4">
      <View className="relative w-9 shrink-0 items-center pt-1">
        {!first && (
          <View
            pointerEvents="none"
            className="absolute top-0 h-5 w-[2px] bg-[#D5E8EB]"
          />
        )}

        {!last && (
          <View
            pointerEvents="none"
            className="absolute bottom-0 top-5 w-[2px] bg-[#D5E8EB]"
          />
        )}

        <View className={`h-8 w-8 items-center justify-center rounded-full ${style.ring}`}>
          <View className={`h-[22px] w-[22px] items-center justify-center rounded-full ${style.fill}`}>
            <Ionicons
              name={event.icon ?? style.icon}
              size={13}
              color="#FFFFFF"
            />
          </View>
        </View>
      </View>

      <View className="min-w-0 flex-1 gap-1 pb-5">
        <Text className="text-sm font-sansSemibold leading-5 text-[#10202D] sm:text-base">
          {event.title}
        </Text>

        <Text className="text-sm font-sans leading-5 text-[#344C5D]">
          {event.description}
        </Text>

        <Text className="text-xs font-sans leading-4 text-[#526574]">
          {event.timestamp}
        </Text>
      </View>
    </View>
  );
}

export function ActivityScreen({
  events,
  userName,
  onNotifications,
}: {
  events: readonly ActivityEvent[];
  userName?: string | undefined;
  onNotifications?: (() => void) | undefined;
}) {
  const [activeTab, setActiveTab] = useState<ActivityTab>("All");
  const visibleEvents =
    activeTab === "All"
      ? events
      : events.filter((event) => event.category === activeTab);

  return (
    <ScrollView
      className="flex-1 bg-[#F5F8FA]"
      contentContainerClassName="grow"
    >
      <View className="mx-auto w-full max-w-[1040px] gap-4 px-4 pb-8 pt-2 sm:px-8">
        <ActivityHeader
          userName={userName}
          onNotifications={onNotifications}
        />

        <ActivityTabs activeTab={activeTab} onChange={setActiveTab} />

        <View className="rounded-2xl bg-white/60 px-3 pb-1 pt-4 sm:px-5 shadow-md">
          {visibleEvents.length > 0 ? (
            visibleEvents.map((event, index) => (
              <TimelineItem
                key={event.id}
                event={event}
                first={index === 0}
                last={index === visibleEvents.length - 1}
              />
            ))
          ) : (
            <View className="items-start gap-2 px-1 pb-5 pt-1">
              <Text className="text-sm font-sansSemibold text-[#10202D]">
                No activity to show
              </Text>
              <Text className="text-sm font-sans leading-5 text-[#475C69]">
                {activeTab === "All"
                  ? "Your TrustLink updates will appear here."
                  : "There are no events in this category yet."}
              </Text>

              {activeTab !== "All" && (
                <Pressable
                  onPress={() => setActiveTab("All")}
                  accessibilityRole="button"
                  className="min-h-[44px] justify-center"
                >
                  <Text className="text-sm font-sansSemibold text-[#00675F]">
                    View all activity
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${date} · ${time}`;
}

const EVENT_META: Record<
  string,
  { category: ActivityCategory; title: string; icon: IconName }
> = {
  pending_acceptance: {
    category: "Agreements",
    title: "New Agreement",
    icon: "document-text-outline",
  },
  active: {
    category: "Agreements",
    title: "Agreement Activated",
    icon: "shield-checkmark-outline",
  },
  completed: {
    category: "Agreements",
    title: "Agreement Completed",
    icon: "checkmark",
  },
  cancelled: {
    category: "Agreements",
    title: "Agreement Cancelled",
    icon: "close-circle-outline",
  },
  disputed: {
    category: "Disputes",
    title: "Dispute Opened",
    icon: "alert-outline",
  },
};

function eventsFromAgreements(rows: AgreementSummary[]): ActivityEvent[] {
  return [...rows]
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    )
    .map((a) => {
      const meta = EVENT_META[a.status] ?? EVENT_META.pending_acceptance!;
      return {
        id: `${a.id}:${a.status}`,
        category: meta.category,
        title: meta.title,
        description: a.title,
        timestamp: formatTimestamp(a.updated_at),
        icon: meta.icon,
      };
    });
}

export default function ActivityRoute() {
  const { token, user } = useAuth();
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setEvents([]);
      setLoading(false);
      return;
    }
    let mounted = true;
    agreementsApi
      .list(token)
      .then((rows) => {
        if (mounted) setEvents(eventsFromAgreements(rows));
      })
      .catch(() => {
        if (mounted) setEvents([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [token]);

  const userName = user?.display_name ?? user?.username ?? undefined;

  if (loading) {
    return (
      <View className="flex-1 bg-[#F5F8FA]">
        <View className="mx-auto w-full max-w-[1040px] gap-4 px-4 pb-8 pt-2 sm:px-8">
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-10 rounded-xl" />
          <View className="gap-3 rounded-2xl bg-white p-4 shadow-md">
            {[0, 1, 2, 3, 4].map((i) => (
              <View key={i} className="flex-row items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <View className="flex-1 gap-2">
                  <Skeleton className="h-3 w-2/5 rounded" />
                  <Skeleton className="h-3 w-3/5 rounded" />
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  }

  return (
    <ActivityScreen
      events={events}
      userName={userName}
    />
  );
}