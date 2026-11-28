/**
 * Native (iOS/Android) stub for the Solana wallet adapter.
 *
 * The real adapter implementation lives in solana-wallet.web.tsx — Metro
 * resolves the .web variant on web and this file on native, so the
 * wallet-adapter packages (browser-oriented, Hermes-unsafe) are never
 * imported on device. Native wallet sign-in goes through
 * lib/mwa.ts (Solana Mobile Wallet Adapter) instead.
 */

import React, { createContext, useContext } from "react";
import { WalletReadyState } from "@solana/wallet-adapter-base";

export interface SolanaWalletState {
  connected: boolean;
  walletName: string | null;
  address: string | null;
  connecting: boolean;
  wallets: { name: string; readyState: WalletReadyState }[];
  connect: (walletName?: string) => Promise<void>;
  disconnect: () => Promise<void>;
  signMessage: (message: string) => Promise<string>;
  signTransaction: (txBase64: string) => Promise<string>;
}

const Ctx = createContext<SolanaWalletState>({
  connected: false,
  walletName: null,
  address: null,
  connecting: false,
  wallets: [],
  connect: async () => {
    throw new Error("Wallet connect is only supported on web");
  },
  disconnect: async () => {},
  signMessage: async () => {
    throw new Error("no wallet connected");
  },
  signTransaction: async () => {
    throw new Error("no wallet connected");
  },
});

export function useSolanaWallet(): SolanaWalletState {
  return useContext(Ctx);
}

export function SolanaWalletRoot({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function SolanaWalletBridge({ children }: { children: React.ReactNode }) {
  return <Ctx.Provider value={useContext(Ctx)}>{children}</Ctx.Provider>;
}
