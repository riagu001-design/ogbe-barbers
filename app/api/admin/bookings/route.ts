import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { changeBookings, getBookings } from "@/lib/bookings";
import { clashes, type Status } from "@/lib/booking-types";
import { completeBooking, Refused as StaffRefused } from "@/lib/staff";
import { NO_PAY, parsePay } from "@/lib/staff-types";
import { getTeam } from "@/lib/team";
import { stripe } from "@/lib/stripe";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
class Refused extends Error {}

async function handle(req: Request) {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  const q = new URL(req.url).searchParams;
  const id = q.get("id");
  const status = q.get("status") as Status;
  try {
    if (q.has("done")) {
      const pay = parsePay(q.get("method"), q.get("code"), q.get("rest"));
      if (!pay) return fail(NO_PAY);
      await completeBooking(String(id), Math.round(Number(q.get("done")) * 100), pay);
      return NextResponse.json({ bookings: await getBookings() });
    }
    if (q.has("refund")) {
      const b = (await getBookings()).find((x) => x.id === id);
      if (!b?.paymentIntent || b.refunded || (b.status !== "declined" && b.status !== "cancelled")) return fail("There is no deposit to refund on that booking.", 409);
      await stripe("POST", "refunds", { payment_intent: b.paymentIntent, amount: b.paidPence }, `refund-${b.id}`);
      return NextResponse.json({ bookings: await changeBookings((list) => list.map((x) => (x.id === id ? { ...x, refunded: true } : x))) });
    }
    const assign = q.has("staff") ? (await getTeam()).find((m) => m.id === q.get("staff")) : undefined;
    const bookings = await changeBookings((list) => {
      if (req.method === "DELETE") {
        const old = list.find((b) => b.id === id);
        if (old?.paidPence && !old.refunded && (old.status === "declined" || old.status === "cancelled")) throw new Refused("Refund the deposit before deleting this record.");
        return list.filter((b) => b.id !== id);
      }
      const found = list.find((b) => b.id === id);
      if (q.has("staff")) {
        if (!found || !assign || (found.status !== "new" && found.status !== "confirmed")) throw new Refused("That booking cannot be changed. Refresh the page.");
        if (clashes(list, assign.id, found.date, found.time, found.minutes, found.id)) throw new Refused(`${assign.name} already has a confirmed booking at that time.`);
        return list.map((b) => (b.id === id ? { ...b, staffId: assign.id, staffName: assign.name } : b));
      }
      if (!found || !["new", "confirmed", "declined", "cancelled"].includes(status)) throw new Refused("That booking no longer exists. Refresh the page.");
      if (status === "confirmed" && clashes(list, found.staffId, found.date, found.time, found.minutes, found.id)) throw new Refused(`${found.staffName} already has a confirmed booking at that time.`);
      return list.map((b) => (b.id === id ? { ...b, status } : b));
    });
    return NextResponse.json({ bookings });
  } catch (e) {
    if (e instanceof Refused || e instanceof StaffRefused) return fail(e.message, 409);
    console.error(e);
    return fail("Could not save. Please try again.", 502);
  }
}

export const PATCH = handle;
export const DELETE = handle;
