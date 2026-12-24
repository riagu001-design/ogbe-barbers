import { NextResponse } from "next/server";
import { COOKIE, newSession, passwordMatches } from "@/lib/auth";
import { countTry, rightPassword } from "@/lib/owner-lock";
import { Refused } from "@/lib/staff";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({}));
  const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  try {
    await countTry(ip);
  } catch (e) {
    if (e instanceof Refused) return NextResponse.json({ error: e.message }, { status: 429 });
    console.error(e);
    return NextResponse.json({ error: "Could not sign in. Please try again." }, { status: 502 });
  }
  if (!passwordMatches(String(password ?? ""))) {
    await new Promise((r) => setTimeout(r, 1000));
    return NextResponse.json({ error: "That password is not right." }, { status: 401 });
  }
  await rightPassword(ip).catch(console.error);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, newSession(), { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 14 * 86400 });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}
