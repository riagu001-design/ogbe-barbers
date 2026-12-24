import { NextResponse } from "next/server";
import { currentCustomer, getPackages } from "@/lib/customers";
import { checkout } from "@/lib/payments";
import { caught, fail } from "@/lib/respond";
import { paymentsOn } from "@/lib/stripe";

export async function POST(req: Request) {
  try {
    if (!(await paymentsOn())) return fail("Online payment is not available. Please pay at the salon.", 503);
    const me = await currentCustomer();
    if (!me) return fail("Please sign in again.", 401);
    const body = await req.json().catch(() => ({}));
    const m = me.membership;
    if (m?.status === "active" && !(m.until && m.until < new Date().toISOString().slice(0, 10))) return fail("You already have a membership. Cancel it first, or ask the salon to change it.");
    const plan = (await getPackages()).find((p) => p.id === body.packageId && p.kind === "membership" && p.visible);
    if (!plan) return fail("That membership is no longer offered.");
    const started = await checkout({ kind: "membership", customerId: me.id, packageId: plan.id, name: plan.name },
      { name: `OGBE ${plan.name} membership`, pence: plan.pricePence, email: me.email, back: "/account", every: plan.period === "once" ? undefined : plan.period });
    return NextResponse.json(started);
  } catch (e) {
    return caught(e);
  }
}
