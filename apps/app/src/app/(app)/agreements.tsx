import { useCallback, useEffect, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Link, router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState, Screen, Skeleton } from "@/components/ui";
import { agreementsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatToken } from "@/lib/format";
import type { AgreementSummary } from "@/lib/types";

const tabs = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "disputed", label: "Disputed" },
  { value: "cancelled", label: "Cancelled" },
] as const;

const statusOptions = [
  ...tabs,
  { value: "draft", label: "Drafts" },
  { value: "pending_acceptance", label: "Awaiting acceptance" },
] as const;

type StatusFilter = (typeof statusOptions)[number]["value"];
type SortOrder = "newest" | "oldest" | "title";
type ToolbarMenu = "status" | "sort";

/** Circle devnet USDC — displayed as "USDC"; other mints show "tokens". */
const USDC_MINT = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";

const statusStyles: Record<string, { label: string; background: string; text: string }> = {
  active: {
    label: "Active",
    background: "bg-[#C9F5E5]",
    text: "text-[#006753]",
  },
  completed: {
    label: "Completed",
    background: "bg-[#C9F5E5]",
    text: "text-[#006753]",
  },
  disputed: {
    label: "Disputed",
    background: "bg-[#FFF0D8]",
    text: "text-[#8C410B]",
  },
  pending_acceptance: {
    label: "Awaiting acceptance",
    background: "bg-[#E4EDFF]",
    text: "text-[#294E97]",
  },
  changes_requested: {
    label: "Changes requested",
    background: "bg-[#FFF0D8]",
    text: "text-[#8C410B]",
  },
  cancelled: {
    label: "Cancelled",
    background: "bg-[#EDF0F3]",
    text: "text-[#475467]",
  },
  draft: {
    label: "Draft",
    background: "bg-[#EDF0F3]",
    text: "text-[#475467]",
  },
};

function createAgreement() {
  router.push("/agreement/new");
}

function getCreatedAt(agreement: AgreementSummary) {
  if ("created_at" in agreement && typeof agreement.created_at === "string") {
    const timestamp = Date.parse(agreement.created_at);
    return Number.isFinite(timestamp) ? timestamp : null;
  }

  return null;
}

function ToolbarButton({
  label,
  expanded,
  onPress,
}: {
  label: string;
  expanded: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      className="min-h-[44px] max-w-full flex-row items-center gap-2 rounded-xl bg-white px-3.5 shadow-md active:bg-[#F0FAF7]"
    >
      <Text className="shrink text-sm font-sansSemibold text-[#10202D]">
        {label}
      </Text>
      <Ionicons
        name={expanded ? "chevron-up" : "chevron-down"}
        size={14}
        color="#526574"
      />
    </Pressable>
  );
}

function ToolbarOptions<T extends string>({
  options,
  selected,
  onSelect,
}: {
  options: readonly { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  return (
    <View className="flex-row flex-wrap gap-2 rounded-xl bg-white p-3 shadow-md">
      {options.map(({ value, label }) => (
        <Pressable
          key={value}
          onPress={() => onSelect(value)}
          accessibilityRole="button"
          accessibilityState={{ selected: value === selected }}
          className={`min-h-[44px] justify-center rounded-lg px-3 ${
            value === selected ? "bg-[#DDF5EF]" : "bg-[#F3F6F8]"
          }`}
        >
          <Text className="text-sm font-sansSemibold text-[#10202D]">
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function AgreementTile({
  agreement,
  grid,
}: {
  agreement: AgreementSummary;
  grid: boolean;
}) {
  const status = statusStyles[agreement.status] ?? {
    ...statusStyles.draft,
    label: agreement.status,
  };

  const amount = formatToken(
    agreement.amount_base_units,
    agreement.token_decimals,
  );

  const mint = `${agreement.token_mint.slice(0, 4)}…${agreement.token_mint.slice(-4)}`;
  const tokenUnit =
    agreement.token_mint === USDC_MINT ? "USDC" : "tokens";

  return (
    <View className={grid ? "w-[49%]" : "w-full"}>
      <Link href={`/agreement/${agreement.id}`} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${agreement.title}, ${amount} ${tokenUnit}, ${status.label}`}
          className="h-full min-h-[126px] flex-row items-start gap-3 rounded-2xl bg-white p-4 shadow-md active:bg-[#F0FAF7] sm:gap-4"
        >
          <View className="relative h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#073B45] sm:h-[76px] sm:w-[76px]">
            <View
              pointerEvents="none"
              className="absolute -bottom-5 -right-4 h-[65px] w-[65px] rounded-full border border-[#2DA79D] bg-[#0B5960]"
            />
            <Ionicons name="document-text" size={28} color="#80E9D9" />
          </View>

          <View className="min-w-0 flex-1 gap-1.5">
            <Text
              numberOfLines={2}
              className="text-sm font-sansSemibold leading-5 text-[#10202D]"
            >
              {agreement.title}
            </Text>

            <View className="flex-row flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <Text
                numberOfLines={1}
                className="max-w-full shrink text-[23px] font-sansSemibold leading-7 text-[#10202D]"
              >
                {amount}
                <Text className="text-xs font-sans leading-4 text-[#475C69]">
                  {" "}
                  {tokenUnit}
                </Text>
              </Text>

              <View className={`rounded-full px-2.5 py-1 ${status.background}`}>
                <Text className={`text-xs font-sansSemibold ${status.text}`}>
                  {status.label}
                </Text>
              </View>
            </View>

            <View className="gap-1 pt-1">
              <Text className="text-xs font-sans leading-4 text-[#475C69]">
                Your role: {agreement.my_role}
              </Text>
              <Text
                numberOfLines={1}
                className="text-xs font-sans leading-4 text-[#475C69]"
              >
                {mint} · {agreement.network}
              </Text>
            </View>
          </View>
        </Pressable>
      </Link>
    </View>
  );
}

export default function AgreementsScreen() {
  const { token } = useAuth();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const { width } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const showMobileBar = width < 768;

  const [query, setQuery] = useState(q ?? "");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [menu, setMenu] = useState<ToolbarMenu | null>(null);
  const [contentWidth, setContentWidth] = useState(0);
  const [items, setItems] = useState<AgreementSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    setQuery(q ?? "");
    setStatus("all");
  }, [q]);

  const load = useCallback(
    async (refresh = false) => {
      if (!token) return;

      const currentRequest = ++requestId.current;
      setError(null);
      setRefreshing(refresh);

      try {
        const result = await agreementsApi.list(token);

        if (currentRequest === requestId.current) {
          setItems(result);
        }
      } catch (cause) {
        if (currentRequest === requestId.current) {
          setError(
            cause instanceof Error ? cause.message : "Could not load agreements.",
          );
        }
      } finally {
        if (currentRequest === requestId.current) {
          setRefreshing(false);
        }
      }
    },
    [token],
  );

  useEffect(() => {
    setItems(null);
    setError(null);
    setRefreshing(false);
    void load();

    return () => {
      requestId.current += 1;
    };
  }, [load]);

  const agreements = items ?? [];
  const search = query.trim().toLowerCase();
  const supportsGrid = contentWidth >= 640;
  const grid = supportsGrid && viewMode === "grid";

  const canSortByDate =
    agreements.length > 0 &&
    agreements.every((agreement) => getCreatedAt(agreement) !== null);

  const sortOptions: { value: SortOrder; label: string }[] = [
    { value: "newest", label: canSortByDate ? "Newest First" : "Default Order" },
    ...(canSortByDate ? [{ value: "oldest" as const, label: "Oldest First" }] : []),
    { value: "title", label: "Title A to Z" },
  ];

  const visibleAgreements = agreements.filter(
    (agreement) =>
      (status === "all" || agreement.status === status) &&
      agreement.title.toLowerCase().includes(search),
  );

  if (sort === "title") {
    visibleAgreements.sort((a, b) => a.title.localeCompare(b.title));
  } else if (canSortByDate) {
    const direction = sort === "oldest" ? 1 : -1;
    visibleAgreements.sort(
      (a, b) => direction * ((getCreatedAt(a) ?? 0) - (getCreatedAt(b) ?? 0)),
    );
  }

  
  const sortLabel =
    sortOptions.find((option) => option.value === sort)?.label ??
    sortOptions[0]?.label ?? "Newest";

  const statusLabel =
    status === "all"
      ? "Filter by status"
      : statusOptions.find((option) => option.value === status)?.label ??
        "Filter by status";

  function selectStatus(value: StatusFilter) {
    setStatus(value);
    setMenu(null);
  }

  function clearFilters() {
    setQuery("");
    selectStatus("all");
  }

  function toggleMenu(value: ToolbarMenu) {
    setMenu((current) => (current === value ? null : value));
  }

  return (
    <Screen>
      <ScrollView
        className="w-full min-w-0 flex-1"
        contentContainerStyle={{
          paddingBottom: showMobileBar ? Math.max(bottom, 10) + 84 : 32,
        }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
            tintColor="#00675F"
            colors={["#00675F"]}
          />
        }
      >
        <View
          className="w-full min-w-0 gap-4 px-2 pt-2"
          onLayout={({ nativeEvent }) => {
            setContentWidth(nativeEvent.layout.width);
          }}
        >
          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <View className="h-11 min-w-[175px] max-w-[420px] flex-1 flex-row items-center gap-2 rounded-xl bg-[#EDF0F2] px-3">
              <Ionicons name="search-outline" size={18} color="#526574" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                accessibilityLabel="Search agreements"
                placeholder="Search agreements..."
                placeholderTextColor="#526574"
                returnKeyType="search"
                className="h-full min-w-0 flex-1 text-sm font-sans text-[#10202D]"
              />

              {query.length > 0 && (
                <Pressable
                  onPress={() => setQuery("")}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  hitSlop={8}
                >
                  <Ionicons name="close-circle" size={17} color="#526574" />
                </Pressable>
              )}
            </View>

            <Pressable
              onPress={createAgreement}
              accessibilityRole="button"
              className="min-h-[44px] flex-row items-center gap-2 rounded-xl bg-[#00675F] px-4 shadow-md active:bg-[#004B46]"
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text className="text-sm font-sansSemibold text-white">
                New Agreement
              </Text>
            </Pressable>
          </View>

          <View className="gap-1 pt-1">
            <Text
              accessibilityRole="header"
              className="text-[28px] font-sansSemibold leading-8 tracking-tight text-[#10202D]"
            >
              Agreements
            </Text>
            <Text className="text-sm font-sans leading-5 text-[#475C69]">
              Manage and track all your agreements.
            </Text>
          </View>

          <View className="w-full min-w-0 rounded-xl bg-white shadow-md">
            <ScrollView
              horizontal
              className="w-full min-w-0"
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="grow"
            >
              <View
                accessibilityRole="tablist"
                className="min-w-full flex-row items-center justify-start gap-1 px-2 sm:justify-center sm:gap-4"
              >
                {tabs.map((tab) => {
                  const selected = status === tab.value;
                  const count =
                    tab.value === "all"
                      ? agreements.length
                      : agreements.filter(
                          (agreement) => agreement.status === tab.value,
                        ).length;

                  return (
                    <Pressable
                      key={tab.value}
                      onPress={() => selectStatus(tab.value)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      className="min-h-[48px] shrink-0 items-center justify-center px-2"
                    >
                      <Text
                        numberOfLines={1}
                        className={`text-sm font-sansSemibold ${
                          selected ? "text-[#00675F]" : "text-[#344556]"
                        }`}
                      >
                        {items ? `${tab.label} (${count})` : tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>

          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <View className="flex-row flex-wrap items-center gap-2">
              <ToolbarButton
                label={statusLabel}
                expanded={menu === "status"}
                onPress={() => toggleMenu("status")}
              />
              <ToolbarButton
                label={`Sort by: ${sortLabel}`}
                expanded={menu === "sort"}
                onPress={() => toggleMenu("sort")}
              />
            </View>

            {supportsGrid && (
              <View className="flex-row items-center gap-1 rounded-xl bg-white p-1 shadow-md">
                {(["grid", "list"] as const).map((mode) => {
                  const selected = viewMode === mode;

                  return (
                    <Pressable
                      key={mode}
                      onPress={() => setViewMode(mode)}
                      accessibilityRole="button"
                      accessibilityLabel={`${mode} view`}
                      accessibilityState={{ selected }}
                      className={`h-9 w-9 items-center justify-center rounded-lg ${
                        selected ? "bg-[#E2F5F1]" : "bg-transparent"
                      }`}
                    >
                      <Ionicons
                        name={mode === "grid" ? "grid" : "list"}
                        size={17}
                        color={selected ? "#00675F" : "#475C69"}
                      />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          {menu === "status" && (
            <ToolbarOptions
              options={statusOptions}
              selected={status}
              onSelect={selectStatus}
            />
          )}

          {menu === "sort" && (
            <ToolbarOptions
              options={sortOptions}
              selected={sort}
              onSelect={(value) => {
                setSort(value);
                setMenu(null);
              }}
            />
          )}

          {error && (
            <View className="items-start gap-2 rounded-2xl bg-white p-4 shadow-md">
              <Text accessibilityRole="alert" className="text-sm text-danger">
                {error}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => void load()}
                className="min-h-[44px] justify-center rounded-lg bg-[#E2F5F1] px-4"
              >
                <Text className="text-sm font-sansSemibold text-[#00675F]">
                  Retry
                </Text>
              </Pressable>
            </View>
          )}

          {token && items === null && !error && (
            <View className="flex-row flex-wrap justify-between gap-y-4">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <View
                  key={i}
                  className="w-[49%] gap-3 rounded-2xl bg-white p-4 shadow-md"
                >
                  <View className="flex-row items-start gap-3">
                    <Skeleton className="h-14 w-14 rounded-xl" />
                    <View className="min-w-0 flex-1 gap-2">
                      <Skeleton className="h-3.5 w-4/5 rounded" />
                      <Skeleton className="h-3 w-3/5 rounded" />
                    </View>
                  </View>
                  <Skeleton className="h-6 w-24 rounded" />
                  <Skeleton className="h-3 w-2/5 rounded" />
                </View>
              ))}
            </View>
          )}

          {!error && items?.length === 0 && (
            <EmptyState
              title="No agreements yet"
              description="Create your first agreement to define the work, payment, and milestones."
              actionLabel="New Agreement"
              onAction={createAgreement}
            />
          )}

          {!error && items && items.length > 0 && visibleAgreements.length === 0 && (
            <EmptyState
              title="No matching agreements"
              description="Try another title or choose a different status."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )}

          <View
            className={
              grid ? "flex-row flex-wrap justify-between gap-y-4" : "gap-4"
            }
          >
            {visibleAgreements.map((agreement) => (
              <AgreementTile
                key={agreement.id}
                agreement={agreement}
                grid={grid}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}