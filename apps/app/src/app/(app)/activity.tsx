import { PlaceholderScreen } from "@/components/ui";

export default function ActivityScreen() {
  return (
    <PlaceholderScreen
      title="Escrow activity"
      description="Verified on-chain transactions and milestone events across your agreements."
      emptyTitle="No activity yet"
      emptyDescription="Funding, releases, and milestone events will appear here once verified on Solana."
    />
  );
}
