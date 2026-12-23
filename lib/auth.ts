import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "ogbe_owner";
const sign = (v: string) => createHmac("sha256", process.env.ADMIN_PASSWORD!).update(v).digest("hex");
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));

export const passwordMatches = (p: string) => Boolean(process.env.ADMIN_PASSWORD) && same(p, process.env.ADMIN_PASSWORD!);

export function newSession() {
  const exp = String(Date.now() + 14 * 864e5);
  return `${exp}.${sign(exp)}`;
}

export async function signedIn() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Boolean(sig) && Number(exp) > Date.now() && same(sig, sign(exp));
}
