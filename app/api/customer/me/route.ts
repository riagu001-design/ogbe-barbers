import { NextResponse } from "next/server";
import { ukNow } from "@/lib/booking-types";
import { currentCustomer, deleteCustomer, getPackages, setMembership } from "@/lib/customers";
import { caught, fail } from "@/lib/respond";
import { cancelSubscription, stopRenewing } from "@/lib/payments";

export async function POST(req: Request) {
  try {
    const me = await currentCustomer();
    if (!me) return fail("Please sign in again.", 401);
    const body = await req.json().catch(() => ({}));
    if (body.action === "join") {
      if (me.membership?.status === "active") return fail("You already have a membership. Ask the salon to change it.");
      const plan = (await getPackages()).find((p) => p.id === body.packageId && p.kind === "membership" && p.visible);
      if (!plan) return fail("That membership is no longer offered.");
      await setMembership(me.id, { packageId: plan.id, name: plan.name, status: "requested", since: ukNow().date, until: "" });
    } else if (body.action === "leave") {
      const m = me.membership;
      if (m?.subscriptionId) {
        await stopRenewing(m.subscriptionId);
        await setMembership(me.id, { ...m, ending: true });
      } else await setMembership(me.id, null);
    } else if (body.action === "delete") {
      await cancelSubscription(me.membership?.subscriptionId);
      await deleteCustomer(me.id);
    }
    else return fail("Unknown action.");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return caught(e);
  }
}
