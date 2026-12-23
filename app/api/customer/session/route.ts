import { NextResponse } from "next/server";
import { CUSTOMER_COOKIE, signIn, signUp } from "@/lib/customers";
import { caught, fail } from "@/lib/respond";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const text = (k: string, max: number) => String(body?.[k] ?? "").trim().slice(0, max);
  if (text("website", 10)) return fail("Request refused."); // hidden field only bots fill in
  try {
    const email = text("email", 120).toLowerCase();
    const password = String(body.password ?? "").slice(0, 101);
    const token = body.action === "signup" ? await signUp(text("name", 80), email, text("phone", 20), password, text("friend", 20)) : await signIn(email, password);
    if (!token) {
      await new Promise((r) => setTimeout(r, 1000));
      return fail("That email or password is not right.", 401);
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(CUSTOMER_COOKIE, token, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 14 * 86400 });
    return res;
  } catch (e) {
    return caught(e);
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(CUSTOMER_COOKIE);
  return res;
}
