import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { addDays, ukNow } from "@/lib/booking-types";
import { addPoints, deleteCustomer, editPackages, getCustomers, getPackages, redeem, resetPassword, setMembership } from "@/lib/customers";
import type { Package } from "@/lib/package-types";
import { caught, fail } from "@/lib/respond";
import { cancelSubscription } from "@/lib/payments";

export async function POST(req: Request) {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  try {
    const body = await req.json().catch(() => ({}));
    const id = String(body.id ?? "");
    const today = ukNow().date;
    if (body.action === "savePackage") {
      const p = body.package ?? {};
      const plan: Package = {
        id: String(p.id || crypto.randomUUID()), kind: p.kind === "reward" ? "reward" : "membership",
        name: String(p.name ?? "").trim().slice(0, 60), details: String(p.details ?? "").trim().slice(0, 600), visible: Boolean(p.visible),
        pricePence: Math.round(Number(p.pricePence) || 0), period: p.period === "year" || p.period === "once" ? p.period : "month",
        points: Math.round(Number(p.points) || 0)
      };
      if (!plan.name) return fail("Give the package a name.");
      if (plan.kind === "membership" && !(plan.pricePence > 0 && plan.pricePence <= 1_000_000)) return fail("Enter the membership price.");
      if (plan.kind === "reward" && !(plan.points > 0 && plan.points <= 100_000)) return fail("Enter how many points the reward needs.");
      await editPackages((list) => (list.some((x) => x.id === plan.id) ? list.map((x) => (x.id === plan.id ? plan : x)) : [...list, plan]));
    } else if (body.action === "deletePackage") await editPackages((list) => list.filter((x) => x.id !== id));
    else {
      const person = (await getCustomers()).find((c) => c.id === id);
      if (!person) return fail("That account no longer exists. Refresh the page.");
      if (body.action === "activate") {
        if (!person.membership) return fail("They have not asked for a membership.");
        const plan = (await getPackages()).find((p) => p.id === person.membership!.packageId);
        const days = plan?.period === "year" ? 365 : plan?.period === "month" ? 30 : 0;
        await setMembership(id, { ...person.membership, status: "active", since: today, until: days ? addDays(today, days) : "" });
      } else if (body.action === "end") {
        await cancelSubscription(person.membership?.subscriptionId);
        await setMembership(id, null);
      }
      else if (body.action === "redeem") {
        const reward = (await getPackages()).find((p) => p.id === body.packageId && p.kind === "reward");
        if (!reward) return fail("That reward no longer exists.");
        await redeem(id, reward, today);
      } else if (body.action === "points") {
        const points = Math.round(Number(body.points));
        if (!points || Math.abs(points) > 10_000) return fail("Enter a number of points.");
        await addPoints(id, { id: `m-${crypto.randomUUID()}`, date: today, points, note: "Added by the salon" });
      } else if (body.action === "password") await resetPassword(id, String(body.password ?? ""));
      else if (body.action === "remove") {
        await cancelSubscription(person.membership?.subscriptionId);
        await deleteCustomer(id);
      }
      else return fail("Unknown action.");
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return caught(e);
  }
}
