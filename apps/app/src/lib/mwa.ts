/**
 * Solana Mobile Wallet Adapter (MWA) sign-in — Android only.
 *
 * Talks to a locally installed MWA-compatible wallet app (Seed Vault,
 * Phantom/Solflare Android, etc.) through the mobile-wallet-adapter
 * protocol. Requires a development build — the protocol ships a native
 * module that Expo Go does not include.
 *
 * The flow mirrors the wallet-adapter path: authorize → fetch TrustLink
 * challenge → signMessages → verify, so the resulting session is identical.
 */

import { Platform } from "react-native";
import bs58 from "bs58";

import { authApi } from "@/lib/api";
import { base64ToBytes, bytesToBase64 } from "@/lib/solana";

export function isMobileWalletSupported(): boolean {
  return Platform.OS === "android";
}

type MwaModule = typeof import("@solana-mobile/mobile-wallet-adapter-protocol");

async function loadProtocol(): Promise<MwaModule> {
  // Lazy require: keeps the native module out of web/iOS bundles' hot path
  // and surfaces a catchable error on Expo Go instead of an import crash.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("@solana-mobile/mobile-wallet-adapter-protocol") as MwaModule;
}

function extractSignature(signedPayloadB64: string): string {
  const bytes = base64ToBytes(signedPayloadB64);
  // MWA wallets may return the raw 64-byte ed25519 signature or a wrapped
  // payload; handle both shapes defensively.
  if (bytes.length === 64) return bs58.encode(bytes);
  try {
    const text = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(text) as { signature?: string };
    if (typeof parsed.signature === "string") {
      const sigBytes = base64ToBytes(parsed.signature);
      if (sigBytes.length === 64) return bs58.encode(sigBytes);
    }
  } catch {
    /* fall through */
  }
  throw new Error("Wallet returned an unrecognized signature payload");
}

export interface MobileWalletSession {
  address: string;
  challengeId: string;
  signature: string;
}

/**
 * Authorize with the mobile wallet, sign the TrustLink challenge, and
 * return everything verify() needs. The caller completes sign-in via
 * authApi.verify / loginWithSignature — same as the extension-wallet path.
 */
export async function mobileWalletChallenge(): Promise<MobileWalletSession> {
  if (!isMobileWalletSupported()) {
    throw new Error("Connect mobile wallet is only available on Android");
  }

  const { transact } = await loadProtocol();

  return transact(async (wallet) => {
    const auth = await wallet.authorize({
      chain: "solana:devnet",
      identity: {
        name: "TrustLink",
        uri: "https://trustlink.app",
      },
    });

    const account = auth.accounts[0];
    if (!account || typeof account.address !== "string") {
      throw new Error("Wallet did not return an account");
    }

    const address = bs58.encode(base64ToBytes(account.address));
    const challenge = await authApi.challenge(address);

    const { signed_payloads } = await wallet.signMessages({
      addresses: [account.address],
      payloads: [bytesToBase64(new TextEncoder().encode(challenge.message))],
    });

    const signed = signed_payloads[0];
    if (!signed) throw new Error("Wallet returned no signature");

    return {
      address,
      challengeId: challenge.challenge_id,
      signature: extractSignature(signed),
    };
  });
}
