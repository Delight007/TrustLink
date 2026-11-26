import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { Button, Card, Input, Screen } from "@/components/ui";
import { agreementsApi, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatToken } from "@/lib/format";
import type { ParticipantRole } from "@/lib/types";
import { colors, radius, spacing, typography } from "@/theme/tokens";

/** Devnet wrapped SOL mint — editable, mainnet mints come later. */
const DEFAULT_MINT = "So11111111111111111111111111111111111111112";

interface MilestoneDraft {
  title: string;
  amount: string;
}

function parseAmount(input: string, decimals: number): number | null {
  const n = Number(input);
  if (!Number.isFinite(n) || n <= 0) return null;
  const base = Math.round(n * 10 ** decimals);
  return Number.isSafeInteger(base) && base > 0 ? base : null;
}

export default function NewAgreementScreen() {
  const { token, walletAddress } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [myRole, setMyRole] = useState<ParticipantRole>("buyer");
  const [counterparty, setCounterparty] = useState("");
  const [mint, setMint] = useState(DEFAULT_MINT);
  const [decimals, setDecimals] = useState("9");
  const [amount, setAmount] = useState("");
  const [milestones, setMilestones] = useState<MilestoneDraft[]>([
    { title: "", amount: "" },
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const decimalsNum = Math.max(0, Math.min(18, parseInt(decimals, 10) || 0));
  const totalBase = parseAmount(amount, decimalsNum);
  const milestoneSum = useMemo(
    () =>
      milestones.reduce((acc, m) => {
        const v = parseAmount(m.amount, decimalsNum);
        return acc + (v ?? 0);
      }, 0),
    [milestones, decimalsNum],
  );
  const sumMatches = totalBase != null && milestoneSum === totalBase;

  const setMilestone = (i: number, patch: Partial<MilestoneDraft>) =>
    setMilestones((ms) => ms.map((m, j) => (j === i ? { ...m, ...patch } : m)));

  const canSubmit =
    title.trim().length > 0 &&
    counterparty.trim().length > 0 &&
    mint.trim().length > 0 &&
    totalBase != null &&
    sumMatches &&
    milestones.every((m) => m.title.trim() && parseAmount(m.amount, decimalsNum) != null) &&
    !busy;

  const submit = async () => {
    if (!token || !canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      const res = await agreementsApi.create(token, {
        title: title.trim(),
        description: description.trim() || undefined,
        token_mint: mint.trim(),
        token_decimals: decimalsNum,
        amount_base_units: totalBase!,
        my_role: myRole,
        counterparty_wallet: counterparty.trim(),
        milestones: milestones.map((m) => ({
          title: m.title.trim(),
          amount_base_units: parseAmount(m.amount, decimalsNum)!,
        })),
      });
      router.replace(`/agreement/${res.id}`);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? `${e.code}: ${e.message}`
          : e instanceof Error
            ? e.message
            : "failed to create agreement",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.pageTitle}>New agreement</Text>
        <Text style={styles.pageDesc}>
          Define the deal before funds move. The counterparty is invited by
          wallet address.
        </Text>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Deal</Text>
          <Input label="Title" value={title} onChangeText={setTitle}
            placeholder="e.g. Website build escrow" />
          <Input label="Description (optional)" value={description}
            onChangeText={setDescription} multiline />
          <View style={styles.roleRow}>
            <Text style={styles.fieldLabel}>Your role</Text>
            {(["buyer", "seller"] as const).map((r) => (
              <Pressable
                key={r}
                onPress={() => setMyRole(r)}
                style={[styles.roleChip, myRole === r && styles.roleChipActive]}
              >
                <Text
                  style={[
                    styles.roleChipText,
                    myRole === r && styles.roleChipTextActive,
                  ]}
                >
                  {r === "buyer" ? "Buyer (pays)" : "Seller (gets paid)"}
                </Text>
              </Pressable>
            ))}
          </View>
          <Input
            label="Counterparty wallet address"
            value={counterparty}
            onChangeText={setCounterparty}
            placeholder="Solana address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {walletAddress ? (
            <Pressable onPress={() => setCounterparty("")}>
              <Text style={styles.hint}>
                Your wallet: {walletAddress.slice(0, 8)}… — counterparty must be
                a different address.
              </Text>
            </Pressable>
          ) : null}
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Payment</Text>
          <Input
            label="Token mint"
            value={mint}
            onChangeText={setMint}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Input
            label="Decimals"
            value={decimals}
            onChangeText={setDecimals}
            keyboardType="number-pad"
            style={styles.narrow}
          />
          <Input
            label={`Total amount (${decimalsNum} decimals)`}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="e.g. 10"
          />
          {totalBase != null ? (
            <Text style={styles.hint}>
              = {formatToken(totalBase, decimalsNum)} tokens (
              {totalBase.toLocaleString()} base units)
            </Text>
          ) : null}
        </Card>

        <Card style={styles.section}>
          <View style={styles.milestoneHeader}>
            <Text style={styles.sectionTitle}>Milestones</Text>
            <Pressable
              onPress={() =>
                setMilestones((ms) => [...ms, { title: "", amount: "" }])
              }
            >
              <Ionicons name="add-circle" size={24} color={colors.brand[700]} />
            </Pressable>
          </View>
          {milestones.map((m, i) => (
            <View key={i} style={styles.milestoneRow}>
              <View style={{ flex: 1, gap: spacing[2] }}>
                <Input
                  placeholder={`Milestone ${i + 1} title`}
                  value={m.title}
                  onChangeText={(t) => setMilestone(i, { title: t })}
                />
                <Input
                  placeholder="Amount"
                  value={m.amount}
                  onChangeText={(t) => setMilestone(i, { amount: t })}
                  keyboardType="decimal-pad"
                />
              </View>
              {milestones.length > 1 ? (
                <Pressable
                  onPress={() =>
                    setMilestones((ms) => ms.filter((_, j) => j !== i))
                  }
                  style={styles.removeBtn}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              ) : null}
            </View>
          ))}
          <Text
            style={[
              styles.sumHint,
              totalBase != null && !sumMatches && styles.sumBad,
              sumMatches && styles.sumGood,
            ]}
          >
            {totalBase == null
              ? "Enter a total amount"
              : sumMatches
                ? "Milestones add up to the total"
                : `Milestones sum to ${formatToken(milestoneSum, decimalsNum)} — must equal total`}
          </Text>
        </Card>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.actions}>
          <Button
            label="Create agreement"
            onPress={submit}
            disabled={!canSubmit}
            loading={busy}
          />
          <Button
            label="Cancel"
            variant="ghost"
            onPress={() => router.back()}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing[4],
    paddingBottom: spacing[10],
  },
  pageTitle: {
    ...typography.pageTitle,
    color: colors.textPrimary,
  },
  pageDesc: {
    ...typography.body,
    color: colors.textSecondary,
  },
  section: {
    gap: spacing[3],
  },
  sectionTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
  fieldLabel: {
    ...typography.meta,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  roleRow: {
    gap: spacing[2],
  },
  roleChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    alignSelf: "flex-start",
  },
  roleChipActive: {
    backgroundColor: colors.brand[100],
    borderColor: colors.brand[700],
  },
  roleChipText: {
    ...typography.meta,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  roleChipTextActive: {
    color: colors.brand[800],
  },
  narrow: {
    maxWidth: 160,
  },
  hint: {
    ...typography.meta,
    color: colors.textSecondary,
  },
  milestoneHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  milestoneRow: {
    flexDirection: "row",
    gap: spacing[2],
    alignItems: "flex-start",
  },
  removeBtn: {
    padding: spacing[2],
    marginTop: spacing[4],
  },
  sumHint: {
    ...typography.meta,
  },
  sumBad: {
    color: colors.danger,
  },
  sumGood: {
    color: colors.success,
  },
  error: {
    ...typography.body,
    color: colors.danger,
  },
  actions: {
    gap: spacing[3],
    marginTop: spacing[2],
  },
});
