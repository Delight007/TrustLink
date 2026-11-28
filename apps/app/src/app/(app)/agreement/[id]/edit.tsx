import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { Screen, Skeleton } from "@/components/ui";
import { CreateAgreementForm, type AgreementDraft } from "../new";
import { agreementsApi, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AgreementDetail } from "@/lib/types";

function tokensFromBase(base: number, decimals: number): string {
  const value = base / 10 ** decimals;
  return Number.isInteger(value) ? String(value) : value.toFixed(6);
}

/**
 * Edit & resend: creator revises the terms of a changes_requested
 * agreement. Parties are fixed — only deal terms, payment, and milestones
 * can change.
 */
export default function EditAgreementScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useAuth();
  const [detail, setDetail] = useState<AgreementDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !id) return;
    agreementsApi
      .get(token, id)
      .then(setDetail)
      .catch((e) =>
        setError(
          e instanceof ApiError
            ? `${e.code}: ${e.message}`
            : "Failed to load agreement",
        ),
      );
  }, [token, id]);

  async function submit(draft: AgreementDraft) {
    if (!token || !id) throw new Error("Not signed in.");

    const decimalsNum = Math.max(
      0,
      Math.min(18, parseInt(draft.decimals, 10) || 0),
    );
    const totalBase = Math.round(
      Number(draft.amount) * 10 ** decimalsNum,
    );
    if (!Number.isFinite(totalBase) || totalBase <= 0) {
      throw new Error("Invalid total amount.");
    }

    const isProduct = draft.type === "Product";
    const descriptionParts = [draft.description];
    if (isProduct) {
      const productDetails = [
        draft.productQuantity && `Quantity: ${draft.productQuantity}`,
        draft.productCondition && `Condition: ${draft.productCondition}`,
        draft.productAccessories && `Includes: ${draft.productAccessories}`,
      ]
        .filter(Boolean)
        .join(" · ");
      if (productDetails) descriptionParts.push(`Product — ${productDetails}`);

      descriptionParts.push(
        `Delivery & inspection\n${[
          `Delivery method: ${draft.deliveryMethod}`,
          `Expected delivery: ${draft.expectedDeliveryDate}`,
          `Inspection period: ${draft.inspectionPeriod}`,
          `Acceptance criteria: ${draft.acceptanceCriteria}`,
          "Release condition: payment is released after the buyer accepts the product.",
        ].join("\n")}`,
      );
    }
    const description = descriptionParts.filter(Boolean).join("\n\n");

    const milestones = isProduct
      ? [{ title: "Product delivered and accepted", amount: draft.amount.trim() }]
      : draft.milestones;

    const res = await agreementsApi.revise(token, id, {
      title: draft.title,
      description: description || undefined,
      token_mint: draft.mint.trim(),
      token_decimals: decimalsNum,
      amount_base_units: totalBase,
      milestones: milestones.map((m) => ({
        title: m.title.trim(),
        amount_base_units: Math.round(
          Number(m.amount) * 10 ** decimalsNum,
        ),
      })),
    });
    router.replace(`/agreement/${res.id}`);
  }

  if (error) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Text className="text-center text-sm text-[#B42318]">{error}</Text>
          <PressableBack />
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

  if (detail.status !== "changes_requested") {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Text className="text-center text-sm text-[#475C69]">
            This agreement is not awaiting revision.
          </Text>
          <PressableBack />
        </View>
      </Screen>
    );
  }

  const decimalsNum = detail.token_decimals;
  const other = detail.participants.find((p) => !p.is_me);

  const initial: Partial<AgreementDraft> = {
    title: detail.title,
    description: detail.description ?? "",
    role: detail.my_role,
    counterpartyWallet: other?.wallet_address ?? "",
    mint: detail.token_mint,
    decimals: String(decimalsNum),
    amount: tokensFromBase(detail.amount_base_units, decimalsNum),
    milestones: detail.milestones.map((m) => ({
      title: m.title,
      amount: tokensFromBase(m.amount_base_units, decimalsNum),
    })),
  };

  return (
    <CreateAgreementForm
      initialDraft={initial}
      onSubmit={submit}
      submitLabel="Resend invitation"
      busyLabel="Resending…"
    />
  );
}

function PressableBack() {
  return (
    <Text
      onPress={() => router.back()}
      className="text-sm font-sansSemibold text-[#00675F]"
    >
      Go back
    </Text>
  );
}
