/**
 * Solana transaction signing for the dev software wallet.
 *
 * The API returns a base64 VersionedTransaction containing placeholder
 * signatures. Wire format: shortvec(sig_count) + 64B sigs + message bytes.
 * The ed25519 signature covers the serialized message; we sign it and
 * splice it into the first signature slot (all TrustLink instructions
 * have exactly one required signer — the fee payer).
 */

import { ed25519 } from "@noble/curves/ed25519.js";

import { getOrCreateSeed } from "@/lib/wallet";

// ---------- minimal base64 (no deps; RN/Hermes safe) ----------

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

export function bytesToBase64(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i]!;
    const b = bytes[i + 1];
    const c = bytes[i + 2];
    out += B64[a! >> 2]!;
    out += B64[(((a ?? 0) & 3) << 4) | (((b ?? 0) >> 4))]!;
    out += i + 1 < bytes.length ? B64[(((b ?? 0) & 15) << 2) | (((c ?? 0) >> 6))]! : "=";
    out += i + 2 < bytes.length ? B64[(c ?? 0) & 63]! : "=";
  }
  return out;
}

export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/=+$/, "");
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let o = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const n =
      (B64.indexOf(clean[i]!) << 18) |
      (B64.indexOf(clean[i + 1]!) << 12) |
      ((clean[i + 2] ? B64.indexOf(clean[i + 2]!) : 0) << 6) |
      (clean[i + 3] ? B64.indexOf(clean[i + 3]!) : 0);
    out[o++] = (n >> 16) & 255;
    if (i + 2 < clean.length) out[o++] = (n >> 8) & 255;
    if (i + 3 < clean.length) out[o++] = n & 255;
  }
  return out.subarray(0, o);
}

// ---------- shortvec ----------

function readShortvec(bytes: Uint8Array, offset: number): [number, number] {
  let value = 0;
  let shift = 0;
  let i = offset;
  for (;;) {
    const b = bytes[i++]!;
    value |= (b & 0x7f) << shift;
    if ((b & 0x80) === 0) break;
    shift += 7;
  }
  return [value, i];
}

function writeShortvec(value: number): Uint8Array {
  const out: number[] = [];
  do {
    let b = value & 0x7f;
    value >>= 7;
    if (value > 0) b |= 0x80;
    out.push(b);
  } while (value > 0);
  return new Uint8Array(out);
}

/**
 * Sign a base64 transaction produced by `escrow/prepare` and return the
 * signed transaction as base64, ready for `escrow/submit`.
 */
export async function signTransaction(txBase64: string): Promise<string> {
  const raw = base64ToBytes(txBase64);
  const [sigCount, msgStart] = readShortvec(raw, 0);
  if (sigCount < 1) throw new Error("transaction has no signature slots");
  const sigBytes = sigCount * 64;
  const message = raw.subarray(msgStart + sigBytes);

  const seed = await getOrCreateSeed();
  const signature = await ed25519.sign(message, seed);

  const out = new Uint8Array(raw.length);
  const prefix = writeShortvec(sigCount);
  out.set(prefix, 0);
  // Copy remaining signatures (all zeros for our single-signer txs).
  out.set(raw.subarray(msgStart + 64, msgStart + sigBytes), prefix.length);
  out.set(signature, prefix.length);
  out.set(message, prefix.length + sigBytes);
  return bytesToBase64(out);
}
