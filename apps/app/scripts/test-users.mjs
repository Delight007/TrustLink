// Temporary diagnostic: A creates agreement inviting B; check who sees it.
import { ed25519 } from "@noble/curves/ed25519.js";
import bs58 from "bs58";

const API = process.env.API_URL ?? "https://trustlink-gmny.onrender.com";
const USDC = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function jpost(url, body) {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      await sleep(1500 * (i + 1));
    }
  }
  throw new Error("rate limited");
}

async function signup() {
  const secret = ed25519.utils.randomSecretKey();
  const pub = ed25519.getPublicKey(secret);
  const address = bs58.encode(pub);

  const ch = await jpost(`${API}/api/v1/auth/wallet/challenge`, {
    wallet_address: address,
    network: "devnet",
  });
  await sleep(600);

  const sig = ed25519.sign(new TextEncoder().encode(ch.message), secret);
  const ver = await jpost(`${API}/api/v1/auth/wallet/verify`, {
    challenge_id: ch.challenge_id,
    signature: bs58.encode(sig),
  });
  await sleep(600);

  return { address, token: ver.token, user: ver.user };
}

const post = (path, token, body) =>
  fetch(`${API}/api/v1${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

const get = (path, token) =>
  fetch(`${API}/api/v1${path}`, {
    headers: { authorization: `Bearer ${token}` },
  }).then((r) => r.json());

const [a, b, c] = [await signup(), await signup(), await signup()];
console.log("A", a.address.slice(0, 8), "| B", b.address.slice(0, 8), "| C", c.address.slice(0, 8));

const create = await post("/agreements", a.token, {
  title: "DIAG-TEST agreement",
  description: "scoping diagnostic",
  token_mint: USDC,
  token_decimals: 6,
  amount_base_units: 1000000,
  my_role: "buyer",
  counterparty_wallet: b.address,
  milestones: [
    { title: "M1", amount_base_units: 1000000 },
  ],
});
const created = await create.json();
console.log("create status", create.status, created.id ?? created);

for (const [name, u] of [["A", a], ["B", b], ["C", c]]) {
  const list = await get("/agreements", u.token);
  const titles = Array.isArray(list) ? list.map((x) => x.title) : list;
  console.log(`${name} sees:`, titles);
}
