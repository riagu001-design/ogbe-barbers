import { NextResponse } from "next/server";
import { fulfil, subscriptionChanged } from "@/lib/payments";
import { hasStripe, stripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

// The notice is only used for its ID: everything is then read back from Stripe itself.
export async function POST(req: Request) {
  if (!hasStripe()) return NextResponse.json({ ok: false }, { status: 404 });
  const event = await req.json().catch(() => null);
  const id = String(event?.data?.object?.id ?? "");
  try {
    if (String(event?.type).startsWith("checkout.session.")) await fulfil(id);
    else if (event?.type === "customer.subscription.deleted") await subscriptionChanged(id);
    else if (event?.type === "invoice.paid" && /^in_[A-Za-z0-9_]+$/.test(id)) {
      const invoice = await stripe<any>("GET", `invoices/${id}`);
      const sub = invoice.parent?.subscription_details?.subscription ?? invoice.subscription;
      if (sub) await subscriptionChanged(String(sub));
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Stripe webhook failed", e);
    return NextResponse.json({ ok: false }, { status: (e as { status?: number }).status === 404 ? 200 : 500 });
  }
}
