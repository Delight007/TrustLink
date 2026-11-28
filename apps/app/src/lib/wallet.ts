/**
 * Dev software wallet — an ed25519 keypair generated on-device.
 *
 * This exists so the auth flow (challenge -> sign -> verify) is usable
 * before a real wallet adapter (Pollar / Wallet Standard) is chosen.
 * The signing path is identical to what a wallet adapter will call, so
 * swapping in Phantom/Solflare later only replaces this module.
 *
 * The seed is persisted via expo-secure-store (Keychain/Keystore on
 * native, localStorage on web).
 */

import { ed25519 } from "@noble/curves/ed25519.js";
import bs58 from "bs58";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const SEED_KEY = "trustlink.dev_wallet_seed";

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function storageGet(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function storageSet(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    try {
      window.localStorage.setItem(key, value);
      return;
    } catch {
      /* fall through */
    }
  }
  await SecureStore.setItemAsync(key, value);
}

let cachedSeed: Uint8Array | null = null;

/** Load the dev wallet seed, generating and persisting one if absent. */
export async function getOrCreateSeed(): Promise<Uint8Array> {
  if (cachedSeed) return cachedSeed;
  const stored = await storageGet(SEED_KEY);
  if (stored) {
    cachedSeed = hexToBytes(stored);
    return cachedSeed;
  }
  const seed = ed25519.utils.randomSecretKey();
  await storageSet(SEED_KEY, bytesToHex(seed));
  cachedSeed = seed;
  return seed;
}

/** Base58 Solana address derived from the seed's public key. */
export async function getAddress(): Promise<string> {
  const seed = await getOrCreateSeed();
  const pub = ed25519.getPublicKey(seed);
  return bs58.encode(pub);
}

/** Sign an arbitrary UTF-8 message; returns base58 signature. */
export async function signMessage(message: string): Promise<string> {
  const seed = await getOrCreateSeed();
  const sig = await ed25519.sign(new TextEncoder().encode(message), seed);
  return bs58.encode(sig);
}
