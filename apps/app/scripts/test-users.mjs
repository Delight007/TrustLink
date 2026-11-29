// Temporary diagnostic: sign in two fresh dev wallets, compare /agreements.
import { ed25519 } from "@noble/curves/ed25519.js";
import bs58 from "bs58";

const API = process.env.API_URL ?? "https://trustlink-gmny.onrender.com";

async function signup() {
  const secret = ed25519.utils.randomSecretKey();
  const pub = ed25519.getPublicKey(secret);
  const address = bs58.encode(pub);

  const ch = await fetch(`${API}/api/v1/auth/wallet/challenge`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ wallet_address: address, network: "devnet" }),
  }).then((r) => r.json());

  const sig = ed25519.sign(new TextEncoder().encode(ch.message), secret);
  const ver = await fetch(`${API}/api/v1/auth/wallet/verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      challenge_id: ch.challenge_id,
      signature: bs58.encode(sig),
    }),
  }).then((r) => r.json());

  return { address, token: ver.token, user: ver.user };
}

const [a, b] = await Promise.all([signup(), signup()]);
console.log("userA", a.address.slice(0, 8), a.user?.id);
console.log("userB", b.address.slice(0, 8), b.user?.id);

for (const [name, u] of [["A", a], ["B", b]]) {
  const res = await fetch(`${API}/api/v1/agreements`, {
    headers: { authorization: `Bearer ${u.token}` },
  });
  const list = await res.json();
  console.log(`agreements for ${name}:`, Array.isArray(list) ? list.length : list);
  if (Array.isArray(list)) {
    for (const ag of list) console.log("  -", ag.id?.slice(0, 8), ag.title, ag.my_role);
  }
}
