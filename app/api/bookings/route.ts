import { NextResponse } from "next/server";
import { currentCustomer } from "@/lib/customers";
import { alertOwner } from "@/lib/alert";
import { changeBookings, getBookings } from "@/lib/bookings";
import { clashes, slotsFor, type Booking } from "@/lib/booking-types";
import { calculateDepositPence } from "@/lib/deposit";
import { checkout } from "@/lib/payments";
import { DEPOSIT_PENCE, paymentsOn } from "@/lib/stripe";
import { allServices } from "@/lib/services";
import { getHours } from "@/lib/staff";
import { works } from "@/lib/staff-types";
import { getTeam, storageReady } from "@/lib/team";

export const dynamic = "force-dynamic";
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
class Refused extends Error {}
const OFFLINE = "We could not reach the booking system. Please call 07501 774197.";

// Whether the chosen person (or, for "anyone", at least one of the team) works then.
async function availability(staffId: string) {
  const [team, hours] = await Promise.all([getTeam(), getHours()]);
  const ids = staffId === "any" ? team.filter((m) => m.visible).map((m) => m.id) : [staffId];
  return (date: string, time: string, minutes: number) => !ids.length || ids.some((id) => works(hours[id], date, time, minutes));
}

// Which start times are already taken. Returns times only, never customer details.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const date = q.get("date") ?? "";
  const minutes = Number(q.get("minutes")) || 30;
  const list = storageReady() ? await getBookings().catch(() => []) : [];
  const staff = q.get("staff") ?? "any";
  const free = storageReady() ? await availability(staff).catch(() => () => true) : () => true;
  return NextResponse.json({ taken: slotsFor(date, minutes).filter((t) => !free(date, t, minutes) || clashes(list, staff, date, t, minutes)) });
}

export async function POST(req: Request) {
  if (!storageReady()) return fail(OFFLINE, 503);
  try {
    const body = await req.json().catch(() => ({}));
    const text = (k: string, max: number) => String(body?.[k] ?? "").trim().slice(0, max);
    if (text("website", 10)) return fail("Request refused."); // hidden field only bots fill in

    const chosen = allServices.filter((s) => Array.isArray(body.services) && body.services.includes(s.id));
    const name = text("name", 80), phone = text("phone", 20), email = text("email", 120);
    if (!chosen.length) return fail("Please choose a service.");
    if (name.length < 2) return fail("Please enter your name.");
    if (!/^\+?[0-9 ()-]{10,20}$/.test(phone)) return fail("Please enter a full telephone number.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail("Please enter a valid email address.");

    const minutes = chosen.reduce((n, s) => n + s.durationMin, 0);
    const date = text("date", 10), time = text("time", 10);
    if (!slotsFor(date, minutes).includes(time)) return fail("That time is not available. Please choose another.");

    const staffId = text("staffId", 60) || "any";
    const member = staffId === "any" ? null : (await getTeam()).find((m) => m.id === staffId && m.visible);
    if (member === undefined) return fail("Please choose your barber or stylist again.");

    if (!(await availability(staffId))(date, time, minutes)) return fail("That time is not available. Please choose another.");

    const booking: Booking = {
      id: crypto.randomUUID().slice(0, 8).toUpperCase(), created: new Date().toISOString(), status: "new",
      services: chosen.map((s) => s.name), minutes, depositPence: chosen.reduce((n, s) => n + calculateDepositPence(s), 0),
      staffId, staffName: member?.name ?? "Anyone available", date, time,
      payment: body.payment === "full" || body.payment === "salon" ? body.payment : "deposit", name, phone, email
    };

    const customer = await currentCustomer().catch(() => null);
    if (customer) booking.customerId = customer.id;

    const check = (list: Booking[]) => {
      const waiting = list.filter((b) => b.status === "new");
      const digits = (p: string) => p.replace(/\D/g, "").slice(-10);
      if (waiting.filter((b) => digits(b.phone) === digits(phone)).length >= 3 || waiting.length >= 200) throw new Refused("We already have requests waiting. Please call 07501 774197.");
      if (clashes(list, staffId, date, time, minutes)) throw new Refused("That time has just been taken. Please choose another.");
    };
    if (await paymentsOn()) {
      // The request is only sent to the salon once the deposit is paid.
      check(await getBookings());
      booking.payment = "deposit";
      booking.depositPence = DEPOSIT_PENCE;
      const url = await checkout({ kind: "booking", booking }, { name: "OGBE booking deposit", details: `${booking.services.join(", ")} on ${date} at ${time}`, pence: DEPOSIT_PENCE, email, back: "/book" });
      return NextResponse.json({ url });
    }
    await changeBookings((list) => {
      check(list);
      return [...list, booking];
    });
    await alertOwner(booking);
    return NextResponse.json({ reference: booking.id });
  } catch (e) {
    if (e instanceof Refused) return fail(e.message, 409);
    console.error(e);
    return fail(OFFLINE, 502);
  }
}
