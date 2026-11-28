// import { useMemo, useState } from "react";
// import { Pressable, ScrollView, Text, View } from "react-native";
// import { router } from "expo-router";
// import { Ionicons } from "@expo/vector-icons";

// import { Button, Card, Input, Screen } from "@/components/ui";
// import { agreementsApi, ApiError } from "@/lib/api";
// import { useAuth } from "@/lib/auth";
// import { formatToken } from "@/lib/format";
// import type { ParticipantRole } from "@/lib/types";
// import { colors } from "@/theme/tokens";

// /** Devnet wrapped SOL mint — editable, mainnet mints come later. */
// const DEFAULT_MINT = "So11111111111111111111111111111111111111112";

// interface MilestoneDraft {
//   title: string;
//   amount: string;
// }

// function parseAmount(input: string, decimals: number): number | null {
//   const n = Number(input);
//   if (!Number.isFinite(n) || n <= 0) return null;
//   const base = Math.round(n * 10 ** decimals);
//   return Number.isSafeInteger(base) && base > 0 ? base : null;
// }

// export default function NewAgreementScreen() {
//   const { token, walletAddress } = useAuth();

//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [myRole, setMyRole] = useState<ParticipantRole>("buyer");
//   const [counterparty, setCounterparty] = useState("");
//   const [mint, setMint] = useState(DEFAULT_MINT);
//   const [decimals, setDecimals] = useState("9");
//   const [amount, setAmount] = useState("");
//   const [milestones, setMilestones] = useState<MilestoneDraft[]>([
//     { title: "", amount: "" },
//   ]);
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   const decimalsNum = Math.max(0, Math.min(18, parseInt(decimals, 10) || 0));
//   const totalBase = parseAmount(amount, decimalsNum);
//   const milestoneSum = useMemo(
//     () =>
//       milestones.reduce((acc, m) => {
//         const v = parseAmount(m.amount, decimalsNum);
//         return acc + (v ?? 0);
//       }, 0),
//     [milestones, decimalsNum],
//   );
//   const sumMatches = totalBase != null && milestoneSum === totalBase;

//   const setMilestone = (i: number, patch: Partial<MilestoneDraft>) =>
//     setMilestones((ms) => ms.map((m, j) => (j === i ? { ...m, ...patch } : m)));

//   const canSubmit =
//     title.trim().length > 0 &&
//     counterparty.trim().length > 0 &&
//     mint.trim().length > 0 &&
//     totalBase != null &&
//     sumMatches &&
//     milestones.every((m) => m.title.trim() && parseAmount(m.amount, decimalsNum) != null) &&
//     !busy;

//   const submit = async () => {
//     if (!token || !canSubmit) return;
//     setBusy(true);
//     setError(null);
//     try {
//       const res = await agreementsApi.create(token, {
//         title: title.trim(),
//         description: description.trim() || undefined,
//         token_mint: mint.trim(),
//         token_decimals: decimalsNum,
//         amount_base_units: totalBase!,
//         my_role: myRole,
//         counterparty_wallet: counterparty.trim(),
//         milestones: milestones.map((m) => ({
//           title: m.title.trim(),
//           amount_base_units: parseAmount(m.amount, decimalsNum)!,
//         })),
//       });
//       router.replace(`/agreement/${res.id}`);
//     } catch (e) {
//       setError(
//         e instanceof ApiError
//           ? `${e.code}: ${e.message}`
//           : e instanceof Error
//             ? e.message
//             : "failed to create agreement",
//       );
//     } finally {
//       setBusy(false);
//     }
//   };

//   return (
//     <Screen>
//       <ScrollView className="flex-1">
//         <View className="gap-4 pb-10">
//           <Text className="text-pageTitle text-textPrimary">New agreement</Text>
//           <Text className="text-body text-textSecondary">
//             Define the deal before funds move. The counterparty is invited by
//             wallet address.
//           </Text>

//           <Card className="gap-3">
//             <Text className="text-cardTitle text-textPrimary">Deal</Text>
//             <Input label="Title" value={title} onChangeText={setTitle}
//               placeholder="e.g. Website build escrow" />
//             <Input label="Description (optional)" value={description}
//               onChangeText={setDescription} multiline />
//             <View className="gap-2">
//               <Text className="text-meta text-textSecondary font-sansSemibold">
//                 Your role
//               </Text>
//               {(["buyer", "seller"] as const).map((r) => (
//                 <Pressable
//                   key={r}
//                   onPress={() => setMyRole(r)}
//                   className={`border rounded-pill py-2 px-4 self-start ${
//                     myRole === r ? "border-brand-700 bg-brand-100" : "border-border"
//                   }`}
//                 >
//                   <Text
//                     className={`text-meta font-sansSemibold ${
//                       myRole === r ? "text-brand-800" : "text-textSecondary"
//                     }`}
//                   >
//                     {r === "buyer" ? "Buyer (pays)" : "Seller (gets paid)"}
//                   </Text>
//                 </Pressable>
//               ))}
//             </View>
//             <Input
//               label="Counterparty wallet address"
//               value={counterparty}
//               onChangeText={setCounterparty}
//               placeholder="Solana address"
//               autoCapitalize="none"
//               autoCorrect={false}
//             />
//             {walletAddress ? (
//               <Pressable onPress={() => setCounterparty("")}>
//                 <Text className="text-meta text-textSecondary">
//                   Your wallet: {walletAddress.slice(0, 8)}… — counterparty must be
//                   a different address.
//                 </Text>
//               </Pressable>
//             ) : null}
//           </Card>

//           <Card className="gap-3">
//             <Text className="text-cardTitle text-textPrimary">Payment</Text>
//             <Input
//               label="Token mint"
//               value={mint}
//               onChangeText={setMint}
//               autoCapitalize="none"
//               autoCorrect={false}
//             />
//             <Input
//               label="Decimals"
//               value={decimals}
//               onChangeText={setDecimals}
//               keyboardType="number-pad"
//               className="max-w-[160px]"
//             />
//             <Input
//               label={`Total amount (${decimalsNum} decimals)`}
//               value={amount}
//               onChangeText={setAmount}
//               keyboardType="decimal-pad"
//               placeholder="e.g. 10"
//             />
//             {totalBase != null ? (
//               <Text className="text-meta text-textSecondary">
//                 = {formatToken(totalBase, decimalsNum)} tokens (
//                 {totalBase.toLocaleString()} base units)
//               </Text>
//             ) : null}
//           </Card>

//           <Card className="gap-3">
//             <View className="flex-row items-center justify-between">
//               <Text className="text-cardTitle text-textPrimary">Milestones</Text>
//               <Pressable
//                 onPress={() =>
//                   setMilestones((ms) => [...ms, { title: "", amount: "" }])
//                 }
//               >
//                 <Ionicons name="add-circle" size={24} color={colors.brand[700]} />
//               </Pressable>
//             </View>
//             {milestones.map((m, i) => (
//               <View key={i} className="flex-row gap-2 items-start">
//                 <View className="flex-1 gap-2">
//                   <Input
//                     placeholder={`Milestone ${i + 1} title`}
//                     value={m.title}
//                     onChangeText={(t) => setMilestone(i, { title: t })}
//                   />
//                   <Input
//                     placeholder="Amount"
//                     value={m.amount}
//                     onChangeText={(t) => setMilestone(i, { amount: t })}
//                     keyboardType="decimal-pad"
//                   />
//                 </View>
//                 {milestones.length > 1 ? (
//                   <Pressable
//                     onPress={() =>
//                       setMilestones((ms) => ms.filter((_, j) => j !== i))
//                     }
//                     className="p-2 mt-4"
//                   >
//                     <Ionicons name="trash-outline" size={18} color={colors.danger} />
//                   </Pressable>
//                 ) : null}
//               </View>
//             ))}
//             <Text
//               className={`text-meta ${
//                 totalBase != null && !sumMatches
//                   ? "text-danger"
//                   : sumMatches
//                     ? "text-success"
//                     : ""
//               }`}
//             >
//               {totalBase == null
//                 ? "Enter a total amount"
//                 : sumMatches
//                   ? "Milestones add up to the total"
//                   : `Milestones sum to ${formatToken(milestoneSum, decimalsNum)} — must equal total`}
//             </Text>
//           </Card>

//           {error ? <Text className="text-body text-danger">{error}</Text> : null}

//           <View className="gap-3 mt-2">
//             <Button
//               label="Create agreement"
//               onPress={submit}
//               disabled={!canSubmit}
//               loading={busy}
//             />
//             <Button
//               label="Cancel"
//               variant="ghost"
//               onPress={() => router.back()}
//             />
//           </View>
//         </View>
//       </ScrollView>
//     </Screen>
//   );
// }


import { useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { Screen } from "@/components/ui";
import { agreementsApi, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatToken } from "@/lib/format";

const trustArtwork = require("../../../public/Teal T Shield with Orbiting Rings.png");

const defaultSteps = ["Details", "Parties", "Milestones", "Review"] as const;
const productSteps = [
  "Details",
  "Parties",
  "Delivery & Inspection",
  "Review",
] as const;
const agreementTypes = [
  "Project",
  "Service",
  "Product",
  "Freelance",
  "Other",
] as const;

const benefits = [
  "Secure escrow protection",
  "Verified counterparties",
  "Transparent milestones",
];

type AgreementType = (typeof agreementTypes)[number];

export type MilestoneDraft = { title: string; amount: string };

export type AgreementDraft = {
  title: string;
  description: string;
  type: AgreementType;
  role: "buyer" | "seller";
  counterpartyWallet: string;
  mint: string;
  decimals: string;
  amount: string;
  milestones: MilestoneDraft[];
  productQuantity: string;
  productCondition: string;
  productAccessories: string;
  deliveryMethod: string;
  expectedDeliveryDate: string;
  inspectionPeriod: string;
  acceptanceCriteria: string;
};

/** Circle devnet USDC mint — dollar-denominated escrow amounts. */
const DEFAULT_MINT = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";

const initialDraft: AgreementDraft = {
  title: "",
  description: "",
  type: "Project",
  role: "buyer",
  counterpartyWallet: "",
  mint: DEFAULT_MINT,
  decimals: "6",
  amount: "",
  milestones: [{ title: "", amount: "" }],
  productQuantity: "",
  productCondition: "",
  productAccessories: "",
  deliveryMethod: "",
  expectedDeliveryDate: "",
  inspectionPeriod: "",
  acceptanceCriteria: "",
};

function parseTokenAmount(input: string, decimals: number): number | null {
  const n = Number(input);
  if (!Number.isFinite(n) || n <= 0) return null;
  const base = Math.round(n * 10 ** decimals);
  return Number.isSafeInteger(base) && base > 0 ? base : null;
}

function StepIndicator({
  current,
  labels,
}: {
  current: number;
  labels: readonly string[];
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="grow items-center px-3"
    >
      {labels.map((label, index) => {
        const active = index === current;
        const complete = index < current;

        return (
          <View key={label} className="flex-1 flex-row items-center">
            {index > 0 && (
              <View
                className={`mx-2 h-px min-w-3 flex-1 ${
                  index <= current ? "bg-[#39AE9D]" : "bg-[#DCE6E8]"
                }`}
              />
            )}

            <View
              accessible
              accessibilityLabel={`Step ${index + 1}: ${label}${complete ? ", completed" : ""}`}
              accessibilityState={{ selected: active }}
              className="shrink-0 flex-row items-center gap-1.5 py-2"
            >
              <View
                className={`h-6 w-6 items-center justify-center rounded-full ${
                  active || complete ? "bg-[#00675F]" : "bg-[#E7EFF1]"
                }`}
              >
                {complete ? (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                ) : (
                  <Text
                    className={`text-xs font-sansSemibold ${
                      active ? "text-white" : "text-[#475C69]"
                    }`}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>

              <Text
                className={`text-xs font-sansSemibold ${
                  active ? "text-[#00675F]" : "text-[#475C69]"
                }`}
              >
                {label}
              </Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  wallet = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  multiline?: boolean;
  wallet?: boolean;
}) {
  return (
    <View className="gap-2">
      <Text className="text-sm font-sansSemibold text-[#10202D]">{label}</Text>

      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#667A86"
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        autoCapitalize={wallet ? "none" : "sentences"}
        autoCorrect={!wallet}
        className={`rounded-xl border border-[#E2EAED] bg-white px-3 text-sm font-sans text-[#10202D] focus:border-[#349F92] ${
          multiline ? "min-h-[108px] py-3" : "min-h-[44px]"
        }`}
      />
    </View>
  );
}

function TrustLinkBenefits() {
  return (
    <View className="w-full max-w-[260px] self-center rounded-2xl bg-[#E1F7F6] shadow-md lg:w-[260px] lg:shrink-0 lg:self-start">
      <View
        className="relative overflow-hidden rounded-2xl"
        style={{ aspectRatio: 2 / 3 }}
      >
        <Image
          source={trustArtwork}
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

        <View className="gap-3 p-5">
          <Text
            accessibilityRole="header"
            className="text-base font-sansSemibold text-[#10202D]"
          >
            Why use TrustLink?
          </Text>

          <View className="gap-2">
            {benefits.map((benefit) => (
              <View key={benefit} className="flex-row items-start gap-2">
                <Ionicons name="checkmark-circle" size={16} color="#008577" />
                <Text className="flex-1 text-xs font-sans leading-4 text-[#24434D]">
                  {benefit}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <View className="gap-1">
      <Text className="text-xs font-sansSemibold text-[#475C69]">{label}</Text>
      <Text selectable className="text-sm font-sans leading-5 text-[#10202D]">
        {value}
      </Text>
    </View>
  );
}

export function CreateAgreementForm({
  onSubmit,
  initialDraft: initial,
  submitLabel = "Create Agreement",
  busyLabel = "Creating…",
}: {
  onSubmit?: (draft: AgreementDraft) => Promise<void>;
  initialDraft?: Partial<AgreementDraft>;
  submitLabel?: string;
  busyLabel?: string;
}) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<AgreementDraft>(() => ({
    ...initialDraft,
    ...initial,
  }));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);

  const isProduct = draft.type === "Product";
  const steps = isProduct ? productSteps : defaultSteps;
  const nextLabels = [
    "Next: Add Parties",
    isProduct ? "Next: Delivery & Inspection" : "Next: Add Milestones",
    "Next: Review",
  ];

  const decimalsNum = Math.max(
    0,
    Math.min(18, parseInt(draft.decimals, 10) || 0),
  );
  const totalBase = parseTokenAmount(draft.amount, decimalsNum);
  const milestoneSum = draft.milestones.reduce(
    (acc, m) => acc + (parseTokenAmount(m.amount, decimalsNum) ?? 0),
    0,
  );
  const sumMatches = totalBase != null && milestoneSum === totalBase;

  function updateField<K extends keyof AgreementDraft>(
    field: K,
    value: AgreementDraft[K],
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError(null);
  }

  function goBack() {
    setError(null);

    if (step > 0) {
      setStep((current) => current - 1);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/agreements");
    }
  }

  async function goNext() {
    if (submitting.current) return;

    if (step === 0 && !draft.title.trim()) {
      setError(isProduct ? "Enter a product name." : "Enter a project title.");
      return;
    }

    if (step === 0 && isProduct) {
      if (!draft.productQuantity.trim()) {
        setError("Enter the product quantity.");
        return;
      }
      if (!draft.productCondition.trim()) {
        setError("Enter the product condition.");
        return;
      }
    }

    if (step === 1 && !draft.counterpartyWallet.trim()) {
      setError("Enter your counterparty’s wallet address.");
      return;
    }

    if (step === 2) {
      if (!draft.mint.trim()) {
        setError("Enter the token mint address.");
        return;
      }
      if (totalBase == null) {
        setError("Enter a valid total amount.");
        return;
      }

      if (isProduct) {
        if (
          !draft.deliveryMethod.trim() ||
          !draft.expectedDeliveryDate.trim() ||
          !draft.inspectionPeriod.trim() ||
          !draft.acceptanceCriteria.trim()
        ) {
          setError(
            "Complete the delivery method, expected date, inspection period, and acceptance criteria.",
          );
          return;
        }
      } else {
        if (draft.milestones.some((m) => !m.title.trim())) {
          setError("Give each milestone a title.");
          return;
        }
        if (!sumMatches) {
          setError(
            `Milestone amounts must add up to the total (${formatToken(milestoneSum, decimalsNum)} ≠ ${formatToken(totalBase, decimalsNum)}).`,
          );
          return;
        }
      }
    }

    setError(null);

    if (step < steps.length - 1) {
      setStep((current) => current + 1);
      return;
    }

    if (!onSubmit) return;

    submitting.current = true;
    setSaving(true);

    try {
      await onSubmit({
        ...draft,
        title: draft.title.trim(),
        description: draft.description.trim(),
        counterpartyWallet: draft.counterpartyWallet.trim(),
        milestones: isProduct
          ? [{ title: "Product delivered and accepted", amount: draft.amount.trim() }]
          : draft.milestones.map((m) => ({
              title: m.title.trim(),
              amount: m.amount.trim(),
            })),
        productQuantity: draft.productQuantity.trim(),
        productCondition: draft.productCondition.trim(),
        productAccessories: draft.productAccessories.trim(),
        deliveryMethod: draft.deliveryMethod.trim(),
        expectedDeliveryDate: draft.expectedDeliveryDate.trim(),
        inspectionPeriod: draft.inspectionPeriod.trim(),
        acceptanceCriteria: draft.acceptanceCriteria.trim(),
      });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not create the agreement.",
      );
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  const review = step === steps.length - 1;
  const submitDisabled = saving || (review && !onSubmit);
  const panelTitles = [
    "Agreement Details",
    "Add Parties",
    isProduct ? "Delivery & Inspection" : "Set Milestones",
    "Review Agreement",
  ];

  return (
    <Screen>
      <ScrollView
        className="flex-1"
        contentContainerClassName="grow"
        keyboardShouldPersistTaps="handled"
      >
        <View className="mx-auto w-full max-w-[1120px] gap-5 px-2 pb-8 pt-2 sm:px-4">
          <View className="gap-1">
            <Text
              accessibilityRole="header"
              className="text-[28px] font-sansSemibold leading-8 tracking-tight text-[#10202D]"
            >
              Create New Agreement
            </Text>
            <Text className="text-sm font-sans leading-5 text-[#475C69]">
              Set up a secure agreement with confidence.
            </Text>
          </View>

          <View className="rounded-xl bg-white shadow-md">
            <StepIndicator current={step} labels={steps} />
          </View>

          <View className="gap-4 lg:flex-row lg:items-start">
            <View className="min-w-0 flex-1 gap-5 rounded-2xl bg-white p-5 shadow-md sm:p-6">
              <Text
                accessibilityRole="header"
                className="text-base font-sansSemibold text-[#10202D]"
              >
                {panelTitles[step]}
              </Text>

              {step === 0 && (
                <>
                  <FormField
                    label={isProduct ? "Product Name" : "Project Title"}
                    value={draft.title}
                    onChangeText={(value) => updateField("title", value)}
                    placeholder={
                      isProduct
                        ? "e.g. Sony WH-1000XM5 Headphones"
                        : "e.g. Website Redesign Project"
                    }
                  />

                  <FormField
                    label="Description"
                    value={draft.description}
                    onChangeText={(value) => updateField("description", value)}
                    placeholder={
                      isProduct
                        ? "Describe the product, scope, and expectations..."
                        : "Describe the project, scope, and expectations..."
                    }
                    multiline
                  />

                  {isProduct && (
                    <>
                      <View className="gap-2">
                        <Text className="text-sm font-sansSemibold text-[#10202D]">
                          Product details
                        </Text>
                        <View className="flex-row gap-2">
                          <View className="flex-1">
                            <FormField
                              label="Quantity"
                              value={draft.productQuantity}
                              onChangeText={(value) =>
                                updateField("productQuantity", value)
                              }
                              placeholder="e.g. 1"
                            />
                          </View>
                          <View className="flex-1">
                            <FormField
                              label="Condition"
                              value={draft.productCondition}
                              onChangeText={(value) =>
                                updateField("productCondition", value)
                              }
                              placeholder="e.g. New, unopened"
                            />
                          </View>
                        </View>
                      </View>

                      <FormField
                        label="Included accessories"
                        value={draft.productAccessories}
                        onChangeText={(value) =>
                          updateField("productAccessories", value)
                        }
                        placeholder="e.g. Charger, case, manual (optional)"
                      />
                    </>
                  )}

                  <View className="gap-2">
                    <Text className="text-sm font-sansSemibold text-[#10202D]">
                      Agreement Type
                    </Text>

                    <View className="flex-row flex-wrap gap-2">
                      {agreementTypes.map((type) => {
                        const selected = draft.type === type;

                        return (
                          <Pressable
                            key={type}
                            onPress={() => updateField("type", type)}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                            className={`min-h-[40px] flex-row items-center gap-1.5 rounded-full border px-3 ${
                              selected
                                ? "border-[#349F92] bg-[#E4F8F3]"
                                : "border-transparent bg-[#F2F6F8]"
                            }`}
                          >
                            {selected && (
                              <Ionicons
                                name="checkmark-circle"
                                size={14}
                                color="#008577"
                              />
                            )}
                            <Text
                              className={`text-xs font-sansSemibold ${
                                selected ? "text-[#00675F]" : "text-[#344556]"
                              }`}
                            >
                              {type}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                </>
              )}

              {step === 1 && (
                <View className="gap-4">
                  <View className="gap-2">
                    <Text className="text-sm font-sansSemibold text-[#10202D]">
                      Your role
                    </Text>
                    <View className="flex-row gap-2">
                      {(["buyer", "seller"] as const).map((r) => {
                        const selected = draft.role === r;
                        return (
                          <Pressable
                            key={r}
                            onPress={() => updateField("role", r)}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                            className={`min-h-[40px] flex-1 items-center justify-center rounded-xl border ${
                              selected
                                ? "border-[#349F92] bg-[#E4F8F3]"
                                : "border-[#E2EAED] bg-white"
                            }`}
                          >
                            <Text
                              className={`text-xs font-sansSemibold ${
                                selected ? "text-[#00675F]" : "text-[#344556]"
                              }`}
                            >
                              {r === "buyer" ? "Buyer (pays)" : "Seller (gets paid)"}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  <FormField
                    label="Counterparty wallet address"
                    value={draft.counterpartyWallet}
                    onChangeText={(value) => updateField("counterpartyWallet", value)}
                    placeholder="Enter a Solana wallet address"
                    wallet
                  />
                </View>
              )}

              {step === 2 && (
                <View className="gap-4">
                  <View className="gap-2">
                    <Text className="text-sm font-sansSemibold text-[#10202D]">
                      Payment token
                    </Text>
                    <View className="flex-row gap-2">
                      <View className="flex-1">
                        <FormField
                          label="Token mint"
                          value={draft.mint}
                          onChangeText={(value) => updateField("mint", value)}
                          placeholder="Solana mint address"
                          wallet
                        />
                      </View>
                      <View className="w-[90px]">
                        <FormField
                          label="Decimals"
                          value={draft.decimals}
                          onChangeText={(value) => updateField("decimals", value)}
                          placeholder="6"
                          wallet
                        />
                      </View>
                    </View>
                  </View>

                  <FormField
                    label="Total amount (tokens)"
                    value={draft.amount}
                    onChangeText={(value) => updateField("amount", value)}
                    placeholder="e.g. 100"
                    wallet
                  />

                  {isProduct ? (
                    <View className="gap-4">
                      <View className="rounded-xl bg-[#E4F8F3] p-3">
                        <Text className="text-xs font-sansSemibold text-[#00675F]">
                          Single delivery, single payment. The full amount is
                          held in escrow and released after the buyer accepts
                          the product.
                        </Text>
                      </View>

                      <FormField
                        label="Delivery method"
                        value={draft.deliveryMethod}
                        onChangeText={(value) =>
                          updateField("deliveryMethod", value)
                        }
                        placeholder="e.g. Courier, local pickup, digital download"
                      />

                      <View className="flex-row gap-2">
                        <View className="flex-1">
                          <FormField
                            label="Expected delivery date"
                            value={draft.expectedDeliveryDate}
                            onChangeText={(value) =>
                              updateField("expectedDeliveryDate", value)
                            }
                            placeholder="e.g. Dec 5, 2026"
                          />
                        </View>
                        <View className="flex-1">
                          <FormField
                            label="Inspection period"
                            value={draft.inspectionPeriod}
                            onChangeText={(value) =>
                              updateField("inspectionPeriod", value)
                            }
                            placeholder="e.g. 3 days after delivery"
                          />
                        </View>
                      </View>

                      <FormField
                        label="Acceptance criteria"
                        value={draft.acceptanceCriteria}
                        onChangeText={(value) =>
                          updateField("acceptanceCriteria", value)
                        }
                        placeholder="e.g. Item matches the listing and works as described"
                        multiline
                      />
                    </View>
                  ) : (
                    <>
                      {draft.milestones.map((milestone, index) => (
                    <View key={index} className="gap-2">
                      <FormField
                        label={`Milestone ${index + 1} title`}
                        value={milestone.title}
                        onChangeText={(value) =>
                          updateField(
                            "milestones",
                            draft.milestones.map((item, position) =>
                              position === index
                                ? { ...item, title: value }
                                : item,
                            ),
                          )
                        }
                        placeholder="e.g. Deliver the first design draft"
                      />
                      <FormField
                        label={`Milestone ${index + 1} amount (tokens)`}
                        value={milestone.amount}
                        onChangeText={(value) =>
                          updateField(
                            "milestones",
                            draft.milestones.map((item, position) =>
                              position === index
                                ? { ...item, amount: value }
                                : item,
                            ),
                          )
                        }
                        placeholder="e.g. 50"
                        wallet
                      />
                    </View>
                  ))}

                      <Pressable
                        onPress={() =>
                          updateField("milestones", [
                            ...draft.milestones,
                            { title: "", amount: "" },
                          ])
                        }
                        accessibilityRole="button"
                        className="min-h-[44px] flex-row items-center gap-2 self-start rounded-xl bg-[#E4F8F3] px-4"
                      >
                        <Ionicons name="add" size={17} color="#00675F" />
                        <Text className="text-sm font-sansSemibold text-[#00675F]">
                          Add milestone
                        </Text>
                      </Pressable>
                    </>
                  )}
                </View>
              )}

              {review && (
                <View className="gap-4">
                  <ReviewItem
                    label={isProduct ? "Product Name" : "Project Title"}
                    value={draft.title.trim()}
                  />
                  {draft.description.trim() !== "" && (
                    <ReviewItem label="Description" value={draft.description.trim()} />
                  )}
                  <ReviewItem label="Agreement Type" value={draft.type} />
                  <ReviewItem
                    label={draft.role === "buyer" ? "Buyer (you)" : "Seller (you)"}
                    value={draft.role === "buyer" ? "Buyer — pays" : "Seller — gets paid"}
                  />
                  <ReviewItem
                    label={draft.role === "buyer" ? "Seller" : "Buyer"}
                    value={draft.counterpartyWallet.trim()}
                  />
                  <ReviewItem
                    label="Total amount"
                    value={`${formatToken(totalBase ?? 0, decimalsNum)} tokens`}
                  />
                  <ReviewItem label="Token mint" value={draft.mint.trim()} />

                  {isProduct ? (
                    <>
                      {(draft.productQuantity ||
                        draft.productCondition ||
                        draft.productAccessories) && (
                        <ReviewItem
                          label="Product details"
                          value={[
                            draft.productQuantity && `Qty: ${draft.productQuantity}`,
                            draft.productCondition && `Condition: ${draft.productCondition}`,
                            draft.productAccessories &&
                              `Includes: ${draft.productAccessories}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        />
                      )}
                      <ReviewItem
                        label="Delivery method"
                        value={draft.deliveryMethod}
                      />
                      <ReviewItem
                        label="Expected delivery"
                        value={draft.expectedDeliveryDate}
                      />
                      <ReviewItem
                        label="Inspection period"
                        value={draft.inspectionPeriod}
                      />
                      <ReviewItem
                        label="Acceptance criteria"
                        value={draft.acceptanceCriteria}
                      />
                      <View className="rounded-xl bg-[#E4F8F3] p-3">
                        <Text className="text-xs font-sansSemibold text-[#00675F]">
                          Release condition: Payment is released after the buyer
                          accepts the product. If the item is damaged or differs
                          from the agreement, use TrustLink’s dispute flow.
                        </Text>
                      </View>
                      <ReviewItem
                        label="Escrow milestone"
                        value={`Product delivered and accepted — ${formatToken(
                          totalBase ?? 0,
                          decimalsNum,
                        )} tokens (full amount)`}
                      />
                    </>
                  ) : (
                    draft.milestones.map((milestone, index) => (
                      <ReviewItem
                        key={index}
                        label={`Milestone ${index + 1}`}
                        value={`${milestone.title.trim()} — ${formatToken(
                          parseTokenAmount(milestone.amount, decimalsNum) ?? 0,
                          decimalsNum,
                        )} tokens`}
                      />
                    ))
                  )}
                  {!onSubmit && (
                    <Text className="text-xs font-sans leading-4 text-[#475C69]">
                      Agreement submission is unavailable in this preview.
                    </Text>
                  )}
                </View>
              )}

              {error && (
                <Text accessibilityRole="alert" className="text-sm font-sans text-[#B42318]">
                  {error}
                </Text>
              )}
            </View>

            <TrustLinkBenefits />
          </View>

          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <Pressable
              onPress={goBack}
              disabled={saving}
              accessibilityRole="button"
              className="min-h-[44px] justify-center rounded-xl bg-white px-5 shadow-md active:bg-[#F0FAF7] disabled:opacity-50"
            >
              <Text className="text-sm font-sansSemibold text-[#10202D]">
                {step === 0 ? "Cancel" : "Back"}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => void goNext()}
              disabled={submitDisabled}
              accessibilityRole="button"
              accessibilityState={{ disabled: submitDisabled, busy: saving }}
              className="min-h-[44px] flex-row items-center gap-2 rounded-xl bg-[#00675F] px-5 shadow-md active:bg-[#004B46] disabled:opacity-50"
            >
              <Text className="text-sm font-sansSemibold text-white">
                {saving ? busyLabel : review ? submitLabel : nextLabels[step]}
              </Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

export default function NewAgreementScreen() {
  const { token } = useAuth();

  async function submit(draft: AgreementDraft) {
    if (!token) throw new Error("Not signed in.");

    const decimalsNum = Math.max(
      0,
      Math.min(18, parseInt(draft.decimals, 10) || 0),
    );
    const totalBase = parseTokenAmount(draft.amount, decimalsNum);
    if (totalBase == null) throw new Error("Invalid total amount.");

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

      const deliveryTerms = [
        `Delivery method: ${draft.deliveryMethod}`,
        `Expected delivery: ${draft.expectedDeliveryDate}`,
        `Inspection period: ${draft.inspectionPeriod}`,
        `Acceptance criteria: ${draft.acceptanceCriteria}`,
        "Release condition: payment is released after the buyer accepts the product.",
      ].join("\n");
      descriptionParts.push(`Delivery & inspection\n${deliveryTerms}`);
    }
    const description = descriptionParts.filter(Boolean).join("\n\n");

    try {
      const res = await agreementsApi.create(token, {
        title: draft.title,
        description: description || undefined,
        token_mint: draft.mint.trim(),
        token_decimals: decimalsNum,
        amount_base_units: totalBase,
        my_role: draft.role,
        counterparty_wallet: draft.counterpartyWallet,
        milestones: draft.milestones.map((m) => ({
          title: m.title,
          amount_base_units: parseTokenAmount(m.amount, decimalsNum)!,
        })),
      });
      router.replace(`/agreement/${res.id}`);
    } catch (e) {
      throw e instanceof ApiError
        ? new Error(`${e.code}: ${e.message}`)
        : e instanceof Error
          ? e
          : new Error("Could not create the agreement.");
    }
  }

  return <CreateAgreementForm onSubmit={submit} />;
}