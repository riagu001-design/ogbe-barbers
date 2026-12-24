import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { ukNow } from "@/lib/booking-types";
import { emailGiftCard } from "@/lib/mail";
import { editCards, getCards } from "@/lib/payments";
import { caught, fail } from "@/lib/respond";
import { Refused } from "@/lib/staff";

export async function POST(req: Request) {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  try {
    const body = await req.json().catch(() => ({}));
    if (body.action === "email") {
      const card = (await getCards()).find((c) => c.code === body.code);
      if (!card) return fail("That card was not found. Refresh the page.");
      if (!(await emailGiftCard(card))) return fail("The email did not send. Check the Gmail app password.", 502);
      await editCards((list) => list.map((c) => (c.code === card.code ? { ...c, emailed: true } : c)));
      return NextResponse.json({ ok: true });
    }
    const pence = Math.round(Number(body.amount) * 100);
    if (!(pence > 0)) return fail("Enter the amount used.");
    await editCards((list) => {
      const card = list.find((c) => c.code === body.code);
      if (!card) throw new Refused("That card was not found. Refresh the page.");
      if (pence > card.balancePence) throw new Refused(`Only £${(card.balancePence / 100).toFixed(2)} is left on this card.`);
      return list.map((c) => (c === card ? { ...c, balancePence: c.balancePence - pence, uses: [...c.uses, { date: ukNow().date, pence }] } : c));
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return caught(e);
  }
}
