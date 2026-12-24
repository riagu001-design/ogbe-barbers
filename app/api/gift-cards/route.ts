import { NextResponse } from "next/server";
import { checkout } from "@/lib/payments";
import { caught, fail } from "@/lib/respond";
import { paymentsOn } from "@/lib/stripe";

export async function POST(req: Request) {
  try {
    if (!(await paymentsOn())) return fail("Online payment is not available. Please ask in the salon.", 503);
    const body = await req.json().catch(() => ({}));
    const text = (k: string, max: number) => String(body?.[k] ?? "").trim().slice(0, max);
    const amountPence = Math.round(Number(body.amount) * 100);
    if (!(amountPence >= 1000 && amountPence <= 50000)) return fail("Choose an amount from £10 to £500.");
    const gift = { amountPence, to: text("to", 60), toEmail: text("toEmail", 120), from: text("from", 60), message: text("message", 200) };
    if (!gift.to || !gift.from || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(gift.toEmail)) return fail("Please fill in both names and the recipient's email.");
    const started = await checkout({ kind: "gift", gift }, { name: "OGBE gift card", details: `For ${gift.to}`, pence: amountPence, email: "", back: "/gift-cards" });
    return NextResponse.json(started);
  } catch (e) {
    return caught(e);
  }
}
