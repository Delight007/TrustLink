import { useEffect, useState, type ComponentProps } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Link, router, type Href } from "expo-router";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { FontAwesome5} from "@expo/vector-icons";

import Svg, {
  Defs,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";


import { Card, Skeleton } from "@/components/ui";
import {
  agreementsApi,
  checkApiHealth,
  type HealthStatus,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AgreementSummary } from "@/lib/types";

const bannerArtwork = require("../../public/Mint shield with orbiting teal cubes.png");

const agreementsHref = "/agreements" as Href;
const createAgreementHref = "/agreements/new" as Href;
const activityHref = "/activity" as Href;
const profileHref = "/profile" as Href;

type IconName = ComponentProps<typeof Ionicons>["name"];

const metricWaves = {
  agreements: "M0 42 C12 42 14 29 25 29 S39 40 49 32 S63 20 75 20 S90 21 100 12",
  escrow: "M0 44 C12 44 14 35 24 35 S37 36 47 27 S61 22 72 24 S89 17 100 13",
  completed: "M0 45 C9 45 15 37 25 37 S37 37 45 29 S59 29 69 20 S85 21 100 12",
  trust: "M0 43 C10 43 14 34 24 34 S36 41 46 31 S60 35 70 24 S85 26 100 13",
} as const;

type MetricId = keyof typeof metricWaves;

interface DashboardMetric {
  id: MetricId;
  label: string;
  icon: string;
  value: string;
  wave: string;
}

function initialsOf(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

function DashboardHeader({ displayName }: { displayName: string | null }) {
  const [query, setQuery] = useState("");

  function searchAgreements() {
    const search = query.trim();

    router.push(
      search
        ? ({ pathname: "/agreements", params: { q: search } } as Href)
        : agreementsHref,
    );
  }

  return (
    <View className="min-h-[76px] flex-row items-center justify-between gap-3 px-5 lg:min-h-[88px] lg:px-9">
      <View className="h-11 min-w-0 max-w-[580px] flex-1 flex-row items-center gap-2 rounded-xl bg-[#EDF0F2] pl-3">
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={searchAgreements}
          accessibilityLabel="Search agreements"
          placeholder="Search agreements..."
          placeholderTextColor="#546475"
          returnKeyType="search"
          className="h-full min-w-0 flex-1 text-sm text-[#101828]"
        />

        <Pressable
          onPress={searchAgreements}
          accessibilityRole="button"
          accessibilityLabel="Submit agreement search"
          className="h-11 w-11 items-center justify-center rounded-xl active:bg-[#DDE5E8]"
        >
          <Ionicons name="search-outline" size={21} color="#101828" />
        </Pressable>
      </View>

      <View className="shrink-0 flex-row items-center gap-1 sm:gap-3">
        <Link href={activityHref} asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Open activity"
            className="h-11 w-11 items-center justify-center rounded-full active:bg-[#D9F1ED]"
          >
            <Ionicons name="notifications-outline" size={23} color="#10202D" />
          </Pressable>
        </Link>

        <Link href={profileHref} asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Open profile"
            className="h-11 flex-row items-center gap-2"
          >
            <View className="h-10 w-10 items-center justify-center rounded-full bg-[#043B3B]">
              <Text className="text-sm font-sansBold text-white">
                {initialsOf(displayName)}
              </Text>
            </View>
            <View className="hidden sm:flex">
              <Ionicons name="chevron-down" size={15} color="#10202D" />
            </View>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

function CreateAgreementButton() {
  return (
    <Link href={createAgreementHref} asChild>
      <Pressable
        accessibilityRole="link"
        className="min-h-[42px] flex-row items-center gap-3 self-start rounded-xl bg-[#00675F] px-4 active:bg-[#004B46]"
      >
        <Text className="text-sm font-sansSemibold text-white">
          Create agreement
        </Text>
        <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
      </Pressable>
    </Link>
  );
}

function OverviewHero({ displayName }: { displayName: string | null }) {
  return (
    <View className="relative overflow-hidden bg-white lg:min-h-[440px] 2xl:min-h-[480px]">
      <View className="absolute inset-0 hidden items-center justify-center overflow-hidden xl:flex">
        <Image
          source={bannerArtwork}
          resizeMode="cover"
          accessible={false}
          style={{ width: "100%", height: "100%", transform: [{ scale: 1.18 }] }}
        />
      </View>

      <DashboardHeader displayName={displayName} />

      <View className="flex-1 justify-end px-5 pb-6 pt-4 lg:px-9">
        <View className="w-full items-start xl:w-[48%]">
          <Text className="mb-1 text-base font-sansSemibold text-[#344556]">
            {greeting()}, {displayName ?? "there"}
          </Text>

          <Text
            accessibilityRole="header"
            className="text-[34px] font-sansBold leading-[38px] tracking-tight text-[#101828] xl:text-[44px] xl:leading-[46px] 2xl:text-[52px] 2xl:leading-[54px]"
          >
            Your transactions,{"\n"}
            <Text className="text-[#00675F]">protected.</Text>
          </Text>

          <Text className="mb-3 mt-3 max-w-[370px] text-sm leading-5 text-[#213645] lg:text-base">
            Secure your deals with TrustLink escrow and counterparty checks.
          </Text>

          <CreateAgreementButton />
        </View>
      </View>
    </View>
  );
}

function MetricWave({ metric }: { metric: DashboardMetric }) {
  const gradientId = `overview-wave-${metric.id}`;

  return (
    <View
      pointerEvents="none"
      className="absolute bottom-0 right-0 h-[52px] w-[46%]"
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 100 55"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#00B99D" stopOpacity={0.32} />
            <Stop offset="100%" stopColor="#00B99D" stopOpacity={0} />
          </LinearGradient>
        </Defs>

        <Path
          d={`${metric.wave} L100 55 L0 55 Z`}
          fill={`url(#${gradientId})`}
        />

        <Path
          d={metric.wave}
          fill="none"
          stroke="#09B99D"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

function MetricCard({ metric }: { metric: DashboardMetric }) {
  return (
    <View className="relative min-h-[104px] min-w-[46%] flex-1 overflow-hidden rounded-2xl bg-white px-3.5 py-3 shadow-md lg:min-w-0">
      <MetricWave metric={metric} />

      <View className="flex-row items-start justify-between gap-2">
        <FontAwesome5 name={metric.icon} solid size={24} color="#00A991" />
      </View>

      {metric.value === "…" ? (
        <Skeleton className="mt-1.5 h-7 w-20 rounded-md" />
      ) : (
        <Text className="mt-1.5 text-[23px] font-sansBold leading-7 text-[#101828]">
          {metric.value}
        </Text>
      )}

      <Text className="text-xs font-sansMedium leading-4 text-[#475C69]">
        {metric.label}
      </Text>
    </View>
  );
}

function PanelTitle({
  title,
  icon,
}: {
  title: string;
  icon: IconName;
}) {
  return (
    <View className="min-w-0 flex-1 flex-row items-center gap-2">
      <Ionicons name={icon} size={19} color="#00675F" />
      <Text
        accessibilityRole="header"
        className="shrink text-base font-sansBold text-[#10202D]"
      >
        {title}
      </Text>
    </View>
  );
}

function PanelLink({ href, label }: { href: Href; label: string }) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        className="min-h-[44px] shrink-0 flex-row items-center gap-1"
      >
        <Text className="text-xs font-sansSemibold text-[#00675F]">View all</Text>
        <Ionicons name="arrow-forward" size={14} color="#00675F" />
      </Pressable>
    </Link>
  );
}

const panelClass =
  "min-w-0 flex-1 gap-3 rounded-2xl bg-white p-4 shadow-md";

const escrowLine =
  "M0 92 C14 92 26 68 41 68 S65 81 77 67 S99 39 114 50 S129 79 146 64 S164 59 176 64 S195 39 210 40 S222 44 233 38 S250 23 264 25 S279 17 294 22 S309 33 320 17";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function formatAmount(a: AgreementSummary): string {
  const value = a.amount_base_units / 10 ** a.token_decimals;
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

const STATUS_META: Record<
  string,
  { label: string; badge: string; icon: IconName }
> = {
  pending_acceptance: {
    label: "Pending",
    badge: "bg-[#E3EDFF] text-[#2953A1]",
    icon: "time-outline",
  },
  active: {
    label: "Active",
    badge: "bg-[#D8F8EF] text-[#00675F]",
    icon: "shield-checkmark-outline",
  },
  completed: {
    label: "Completed",
    badge: "bg-[#E8F5ED] text-[#237A55]",
    icon: "checkmark-circle-outline",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-[#F1F3F4] text-[#526574]",
    icon: "close-circle-outline",
  },
  disputed: {
    label: "Disputed",
    badge: "bg-[#EDE6FF] text-[#6045AD]",
    icon: "warning-outline",
  },
};

const AGREEMENT_ICON: IconName = "document-text-outline";

function EscrowActivity({ items }: { items: AgreementSummary[] }) {
  return (
    <View className={panelClass}>
      <View className="min-h-[44px] flex-row items-center gap-2">
        <PanelTitle title="Escrow activity" icon="stats-chart" />

        <Text className="shrink-0 rounded-lg bg-[#F2F6F7] px-2.5 py-1.5 text-[11px] text-[#475C69]">
          Live
        </Text>
      </View>

      {items.length > 0 ? (
        <>
          <View>
            <View className="flex-row flex-wrap items-center gap-2">
              <Text className="text-[26px] leading-8 font-sansSemibold text-[#10202D]">
                {items.length}
              </Text>
              <View className="flex-row items-center gap-0.5 rounded-full bg-[#D8F8EF] px-2 py-1">
                <Ionicons name="link" size={11} color="#007A65" />
                <Text className="text-[11px] font-sansSemibold text-[#007A65]">
                  on-chain
                </Text>
              </View>
            </View>

            <Text className="text-xs text-[#475C69]">
              Agreements with escrow actions · live data
            </Text>
          </View>

          <View
            accessible
            accessibilityLabel="Escrow activity summary."
          >
            <View className="flex-row gap-2">
              <View className="h-[132px] w-[27px] justify-between">
                {["25k", "20k", "15k", "10k", "5k", "0"].map((label) => (
                  <Text key={label} className="text-[10px] text-[#526574]">
                    {label}
                  </Text>
                ))}
              </View>

              <View className="min-w-0 flex-1">
                <Svg
                  width="100%"
                  height={132}
                  viewBox="0 0 320 120"
                  preserveAspectRatio="none"
                >
                  <Defs>
                    <LinearGradient
                      id="escrow-area"
                      x1="0%"
                      y1="0%"
                      x2="0%"
                      y2="100%"
                    >
                      <Stop offset="0%" stopColor="#19C9AB" stopOpacity={0.46} />
                      <Stop offset="100%" stopColor="#19C9AB" stopOpacity={0.04} />
                    </LinearGradient>
                  </Defs>

                  <Rect width={320} height={120} fill="#F8FBFA" />

                  {[1, 24, 48, 72, 96, 119].map((y) => (
                    <Line
                      key={y}
                      x1={0}
                      y1={y}
                      x2={320}
                      y2={y}
                      stroke="#DCEAE7"
                      strokeDasharray="3 4"
                    />
                  ))}

                  <Path
                    d={`${escrowLine} L320 120 L0 120 Z`}
                    fill="url(#escrow-area)"
                  />
                  <Path
                    d={escrowLine}
                    fill="none"
                    stroke="#007F71"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>

                <View className="mt-1.5 flex-row justify-between">
                  {["Nov 1", "Nov 8", "Nov 15", "Nov 22", "Nov 30"].map(
                    (date) => (
                      <Text key={date} className="text-[10px] text-[#526574]">
                        {date}
                      </Text>
                    ),
                  )}
                </View>
              </View>
            </View>
          </View>
        </>
      ) : (
        <View className="min-h-[150px] justify-center gap-1 py-3">
          <Text className="text-sm font-sansSemibold text-[#10202D]">
            No escrow activity yet
          </Text>
          <Text className="text-sm leading-5 text-[#475C69]">
            Initialize and fund an agreement to start escrow on-chain.
          </Text>
        </View>
      )}
    </View>
  );
}

function RecentAgreements({ items }: { items: AgreementSummary[] }) {
  return (
    <View className={panelClass}>
      <View className="min-h-[44px] flex-row items-center gap-2">
        <PanelTitle title="Recent agreements" icon="document-text" />
        <PanelLink href={agreementsHref} label="View all agreements" />
      </View>

      {items.length > 0 ? (
        <View>
          {items.slice(0, 5).map((agreement, index) => {
            const meta = STATUS_META[agreement.status] ?? STATUS_META.pending_acceptance!;
            return (
              <Link key={agreement.id} href={`/agreement/${agreement.id}`} asChild>
                <Pressable
                  accessibilityRole="link"
                  className={`min-h-[54px] flex-row items-center gap-2 py-2 ${
                    index > 0 ? "border-t border-[#EDF2F2]" : ""
                  }`}
                >
                  <View className="h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F6F3]">
                    <Ionicons name={meta.icon} size={16} color="#007F71" />
                  </View>

                  <View className="min-w-0 flex-1">
                    <Text
                      numberOfLines={1}
                      className="text-xs font-sansSemibold text-[#10202D]"
                    >
                      {agreement.title}
                    </Text>
                    <Text numberOfLines={1} className="text-[11px] text-[#526574]">
                      {agreement.my_role === "buyer" ? "Buyer" : "Seller"} ·{" "}
                      {timeAgo(agreement.created_at)}
                    </Text>
                  </View>

                  <Text className="shrink-0 text-xs font-sansSemibold text-[#10202D]">
                    {formatAmount(agreement)}
                  </Text>

                  <View className="shrink-0">
                    <Text
                      className={`overflow-hidden rounded-full px-2 py-1 text-[10px] font-sansSemibold ${meta.badge}`}
                    >
                      {meta.label}
                    </Text>
                  </View>
                </Pressable>
              </Link>
            );
          })}
        </View>
      ) : (
        <View className="min-h-[150px] justify-center gap-2 py-3">
          <Text className="text-sm font-sansSemibold text-[#10202D]">
            No agreements yet
          </Text>
          <Text className="text-sm leading-5 text-[#475C69]">
            Create an agreement to define the work and set milestones.
          </Text>
          <CreateAgreementButton />
        </View>
      )}
    </View>
  );
}

function RecentActivity({ items }: { items: AgreementSummary[] }) {
  return (
    <View className={panelClass}>
      <View className="min-h-[44px] flex-row items-center gap-2">
        <PanelTitle title="Recent activity" icon="pulse" />
        <PanelLink href={activityHref} label="View all activity" />
      </View>

      {items.length > 0 ? (
        <View>
          {[...items]
            .sort(
              (a, b) =>
                new Date(b.updated_at).getTime() -
                new Date(a.updated_at).getTime(),
            )
            .slice(0, 4)
            .map((a, index, arr) => {
              const meta = STATUS_META[a.status] ?? STATUS_META.pending_acceptance!;
              const title =
                a.status === "completed"
                  ? "Agreement completed"
                  : a.status === "disputed"
                    ? "Dispute opened"
                    : a.status === "active"
                      ? "Agreement activated"
                      : a.status === "pending_acceptance"
                        ? "Agreement created"
                        : "Agreement updated";
              return (
                <View key={a.id} className="min-h-[52px] flex-row gap-2.5">
                  <View className="relative w-5 items-center">
                    {index < arr.length - 1 && (
                      <View className="absolute bottom-0 top-5 w-px bg-[#D8E9E6]" />
                    )}
                    <View className="h-5 w-5 items-center justify-center rounded-full bg-[#00675F]">
                      <Ionicons name={meta.icon} size={12} color="#FFFFFF" />
                    </View>
                  </View>

                  <View className="min-w-0 flex-1 pb-2.5">
                    <Text className="text-xs font-sansSemibold text-[#10202D]">
                      {title}
                    </Text>
                    <Text numberOfLines={1} className="text-[11px] leading-4 text-[#475C69]">
                      {a.title}
                    </Text>
                    <Text className="text-[10px] text-[#526574]">
                      {timeAgo(a.updated_at)}
                    </Text>
                  </View>
                </View>
              );
            })}
        </View>
      ) : (
        <View className="min-h-[150px] justify-center gap-1 py-3">
          <Text className="text-sm font-sansSemibold text-[#10202D]">
            No activity yet
          </Text>
          <Text className="text-sm leading-5 text-[#475C69]">
            Agreement updates and milestone events will appear here.
          </Text>
        </View>
      )}
    </View>
  );
}

export default function OverviewScreen() {
  const { user, token } = useAuth();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [checking, setChecking] = useState(true);
  const [agreements, setAgreements] = useState<AgreementSummary[]>([]);
  const [loadingAgreements, setLoadingAgreements] = useState(true);

  useEffect(() => {
    let mounted = true;

    checkApiHealth()
      .then((result) => {
        if (mounted) setHealth(result);
      })
      .catch(() => {
        if (mounted) setHealth(null);
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!token) {
      setAgreements([]);
      setLoadingAgreements(false);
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
      })
      .finally(() => {
        if (mounted) setLoadingAgreements(false);
      });
    return () => {
      mounted = false;
    };
  }, [token]);

  const activeCount = agreements.filter(
    (a) => a.status === "active" || a.status === "pending_acceptance",
  ).length;
  const escrowTotal = agreements
    .filter((a) => a.status === "active")
    .reduce((sum, a) => sum + a.amount_base_units / 10 ** a.token_decimals, 0);
  const completedCount = agreements.filter(
    (a) => a.status === "completed",
  ).length;

  const metrics: DashboardMetric[] = [
    {
      id: "agreements",
      label: "Active agreements",
      icon: "handshake",
      value: loadingAgreements ? "…" : String(activeCount),
      wave: metricWaves.agreements,
    },
    {
      id: "escrow",
      label: "Funds in escrow",
      icon: "lock",
      value: loadingAgreements
        ? "…"
        : escrowTotal.toLocaleString(undefined, { maximumFractionDigits: 2 }),
      wave: metricWaves.escrow,
    },
    {
      id: "completed",
      label: "Completed deals",
      icon: "check-circle",
      value: loadingAgreements ? "…" : String(completedCount),
      wave: metricWaves.completed,
    },
    {
      id: "trust",
      label: "Trust Score",
      icon: "star",
      value: "—",
      wave: metricWaves.trust,
    },
  ];

  const displayName = user?.display_name ?? user?.username ?? null;

  const apiStatus = checking
    ? "Checking API status…"
    : health
      ? `${health.service}: ${health.status}`
      : "API unreachable. Start services/api to connect.";

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerClassName="grow"
      keyboardShouldPersistTaps="handled"
    >
      <OverviewHero displayName={displayName} />

      <View className="gap-4 px-5 pb-6 pt-4 lg:px-8">
        <View className="flex-row flex-wrap gap-3">
          {metrics.map((metric) => (
            <MetricCard key={metric.id} metric={metric} />
          ))}
        </View>

        <View className="gap-4 xl:flex-row xl:items-stretch">
          <View className="min-w-0 xl:flex-1">
            <EscrowActivity items={agreements.filter((a) => a.status === "active")} />
          </View>

          <View className="min-w-0 xl:flex-1">
            <RecentAgreements items={agreements} />
          </View>

          <View className="min-w-0 xl:w-[220px] 2xl:w-[260px]">
            <RecentActivity items={agreements} />
          </View>
        </View>

      
      </View>
    </ScrollView>
  );
}