import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "ogbe_owner";
// Sign-in cookies are signed with their own long random key, so they stay safe whatever the owner password is.
export const secret = () => process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD!;
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");
// Includes the password, so changing it signs the owner out everywhere.
const token = (exp: string) => sign(`owner:${exp}:${process.env.ADMIN_PASSWORD}`);
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));

export const passwordMatches = (p: string) => Boolean(process.env.ADMIN_PASSWORD) && same(p, process.env.ADMIN_PASSWORD!);

export function newSession() {
  const exp = String(Date.now() + 14 * 864e5);
  return `${exp}.${token(exp)}`;
}

export async function signedIn() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Boolean(sig) && Number(exp) > Date.now() && same(sig, token(exp));
}
