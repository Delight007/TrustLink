/**
 * Solana wallet adapter integration (Phantom / Solflare / Wallet Standard).
 *
 * Used on web (and native where wallets are available). The dev software
 * wallet in lib/wallet.ts remains the fallback for environments without
 * a browser extension.
 */

import React, { createContext, useContext, useMemo } from "react";
import {
  ConnectionProvider,
  useWallet,
  WalletProvider as AdapterWalletProvider,
} from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork, WalletReadyState } from "@solana/wallet-adapter-base";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import { VersionedTransaction } from "@solana/web3.js";
import bs58 from "bs58";

import { base64ToBytes, bytesToBase64 } from "@/lib/solana";

const RPC_URL =
  process.env.EXPO_PUBLIC_SOLANA_RPC_URL ??
  "https://devnet.helius-rpc.com/?api-key=6b828f37-7451-4083-bfe9-b7db76996582";


export function SolanaWalletRoot({ children }: { children: React.ReactNode }) {
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
    ],
    [],
  );
  return (
    <ConnectionProvider endpoint={RPC_URL}>
      <AdapterWalletProvider wallets={wallets} autoConnect>
        {children}
      </AdapterWalletProvider>
    </ConnectionProvider>
  );
}

export interface SolanaWalletState {
  /** True when a real wallet extension is connected via the adapter. */
  connected: boolean;
  walletName: string | null;
  /** Base58 public key of the connected wallet. */
  address: string | null;
  connecting: boolean;
  /** Available adapter wallets (for the picker). */
  wallets: { name: string; readyState: WalletReadyState }[];
  connect: (walletName?: string) => Promise<void>;
  disconnect: () => Promise<void>;
  /** Sign a UTF-8 message; returns base58 signature (API format). */
  signMessage: (message: string) => Promise<string>;
  /** Sign a base64 unsigned tx from escrow/prepare; returns signed base64. */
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

export function SolanaWalletBridge({ children }: { children: React.ReactNode }) {
  const {
    wallets,
    wallet,
    publicKey,
    connected,
    connecting,
    select,
    connect: adapterConnect,
    disconnect: adapterDisconnect,
    signMessage: adapterSignMessage,
    signTransaction: adapterSignTransaction,
  } = useWallet();

  const value = useMemo<SolanaWalletState>(() => {
    const connect = async (walletName?: string) => {
      if (walletName) {
        const target = wallets.find((w) => w.adapter.name === walletName);
        if (!target) throw new Error(`wallet ${walletName} is not available`);
        if (target.adapter.readyState === WalletReadyState.NotDetected) {
          throw new Error(
            `${walletName} extension not detected — install it and reload the page`,
          );
        }
        if (wallet?.adapter.name !== walletName) {
          // select() only schedules a state update — adapterConnect() would
          // still see the previously selected (or no) wallet, so connect the
          // chosen adapter directly. Its events update the provider context
          // once React re-renders and attaches listeners.
          select(target.adapter.name);
          await target.adapter.connect();
        }
        if (!target.adapter.connected) {
          throw new Error(`${walletName} did not connect — try again`);
        }
        return;
      }
      await adapterConnect();
    };
    return {
      connected,
      walletName: wallet?.adapter.name ?? null,
      address: publicKey?.toBase58() ?? null,
      connecting,
      wallets: wallets.map((w) => ({
        name: w.adapter.name,
        readyState: w.adapter.readyState,
      })),
      connect,
      disconnect: adapterDisconnect,
      async signMessage(message: string) {
        if (!adapterSignMessage)
          throw new Error("wallet cannot sign messages");
        const bytes = new TextEncoder().encode(message);
        const res = await adapterSignMessage(bytes);
        const sig =
          res instanceof Uint8Array ? res : (res as { signature: Uint8Array }).signature;
        return bs58.encode(sig);
      },
      async signTransaction(txBase64: string) {
        if (!adapterSignTransaction)
          throw new Error("wallet cannot sign transactions");
        const tx = VersionedTransaction.deserialize(base64ToBytes(txBase64));
        const res = await adapterSignTransaction(tx);
        const signed =
          (res as { signedTransaction?: VersionedTransaction }).signedTransaction ??
          (res as unknown as VersionedTransaction);
        return bytesToBase64(signed.serialize());
      },
    };
  }, [
    wallets,
    wallet,
    publicKey,
    connected,
    connecting,
    select,
    adapterConnect,
    adapterDisconnect,
    adapterSignMessage,
    adapterSignTransaction,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
