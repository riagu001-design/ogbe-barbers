import { NextResponse } from "next/server";
import { cardKey } from "@/lib/giftcard-types";
import { getCards } from "@/lib/payments";
import { caught, fail } from "@/lib/respond";

// A code is hard to guess; this also slows down anyone trying lots of them.
const tries = new Map<string, { n: number; until: number }>();

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "?";
    const now = Date.now();
    const t = tries.get(ip);
    if (t && t.until > now && t.n >= 20) return fail("Too many tries. Please wait 10 minutes.", 429);
    if (tries.size > 1000) tries.clear();
    tries.set(ip, t && t.until > now ? { ...t, n: t.n + 1 } : { n: 1, until: now + 600_000 });

    const body = await req.json().catch(() => ({}));
    // Accept the code with or without OGBE, dashes, spaces or capitals.
    const typed = cardKey(String(body?.code ?? "").slice(0, 200));
    if (!typed) return fail("Type the full code, like OGBE-AB12-CD34.");
    const card = (await getCards()).find((c) => cardKey(c.code) === typed);
    if (!card) return fail("We cannot find that card. Check the code and try again.", 404);
    // Names and emails are never sent back.
    const { code, amountPence, balancePence, test } = card;
    const uses = card.uses.map(({ date, pence }) => ({ date, pence }));
    return NextResponse.json({ code, amountPence, balancePence, uses, test }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return caught(e);
  }
}
