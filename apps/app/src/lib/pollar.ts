/**
 * Pollar email sign-in ("Continue with email, powered by Pollar").
 *
 * Feature-flagged: the button only renders when EXPO_PUBLIC_POLLAR_API_KEY
 * is set. The publishable key comes from the Pollar dashboard — it is a
 * public client key, safe to bundle.
 */

const API_KEY = process.env.EXPO_PUBLIC_POLLAR_PUBLISHABLE_KEY;

export function isPollarConfigured(): boolean {
  return Boolean(API_KEY);
}

export async function signInWithPollarEmail(): Promise<never> {
  // TODO(pollar): wire @pollar/core email OTP once the publishable key is
  // configured — login({ provider: "email" }) → OTP → wallet → challenge
  // signature. Tracked as the remaining piece of the login rework.
  throw new Error("Pollar sign-in is not configured yet");
}
