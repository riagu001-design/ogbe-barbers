import { NextResponse } from "next/server";
import { logIn, Refused, STAFF_COOKIE } from "@/lib/staff";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  try {
    const token = await logIn(String(body?.id ?? "").slice(0, 80), String(body?.password ?? "").slice(0, 100));
    if (!token) {
      await new Promise((r) => setTimeout(r, 1000));
      return NextResponse.json({ error: "That password is not right. If you have none yet, ask the owner." }, { status: 401 });
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(STAFF_COOKIE, token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 14 * 86400 });
    return res;
  } catch (e) {
    if (e instanceof Refused) return NextResponse.json({ error: e.message }, { status: 429 });
    console.error(e);
    return NextResponse.json({ error: "Could not sign in. Please try again." }, { status: 502 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(STAFF_COOKIE);
  return res;
}
