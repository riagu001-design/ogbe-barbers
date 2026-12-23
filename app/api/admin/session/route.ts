import { NextResponse } from "next/server";
import { COOKIE, newSession, passwordMatches } from "@/lib/auth";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({}));
  if (!passwordMatches(String(password ?? ""))) {
    await new Promise((r) => setTimeout(r, 1000));
    return NextResponse.json({ error: "That password is not right." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, newSession(), { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 14 * 86400 });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}
