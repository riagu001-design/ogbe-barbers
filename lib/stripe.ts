import "server-only";
import { signedIn } from "./auth";

// Payments stay off until a Stripe key is saved. A test key only shows them to the signed-in owner.
const key = () => process.env.STRIPE_SECRET_KEY?.trim() ?? "";
export const hasStripe = () => /^(sk|rk)_(live|test)_/.test(key());
export const testMode = () => key().includes("_test_");
export const paymentsOn = async () => hasStripe() && (!testMode() || (await signedIn()));
// With the matching publishable key (safe to show) the card form stays on our site; without it, Stripe's page is used.
export const publishableKey = () => {
  const pk = process.env.STRIPE_PUBLISHABLE_KEY?.trim() ?? "";
  return pk.startsWith(testMode() ? "pk_test_" : "pk_live_") ? pk : "";
};
export const SITE = process.env.SITE_URL?.trim() || "https://ogbebarber.co.uk";
export const DEPOSIT_PENCE = 500;

export async function stripe<T = any>(method: "GET" | "POST" | "DELETE", path: string, params?: Record<string, unknown>, idempotency?: string, version?: string): Promise<T> {
  const form = new URLSearchParams();
  const add = (name: string, v: unknown) => {
    if (v === undefined || v === null || v === "") return;
    if (typeof v === "object") for (const [k, x] of Object.entries(v)) add(`${name}[${k}]`, x);
    else form.append(name, String(v));
  };
  for (const [k, v] of Object.entries(params ?? {})) add(k, v);
  const res = await fetch(`${process.env.STRIPE_API_BASE || "https://api.stripe.com"}/v1/${path}`, {
    method, cache: "no-store", signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Bearer ${key()}`, ...(method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : {}), ...(idempotency ? { "Idempotency-Key": idempotency } : {}), ...(version ? { "Stripe-Version": version } : {}) },
    body: method === "POST" ? form.toString() : undefined
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(`Stripe ${path} (${res.status}): ${data?.error?.message ?? ""}`), { status: res.status });
  return data as T;
}
