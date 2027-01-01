import { NextResponse } from "next/server";
import { parseHours } from "@/lib/parse";
import { NO_PAY, parsePay } from "@/lib/staff-types";
import { allServices } from "@/lib/services";
import { addWalkIn, completeBooking, Refused, saveHours, staffMember } from "@/lib/staff";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

// Everything here acts only on the signed-in person's own records.
export async function POST(req: Request) {
  try {
    const me = await staffMember();
    if (!me) return fail("Please sign in again.", 401);
    const body = await req.json().catch(() => ({}));
    const pence = Math.round(Number(body.amount) * 100);
    if (body.action === "hours") {
      const hours = parseHours(body.hours);
      if (!hours) return fail("Check your hours: each working day needs a finish time after the start time.");
      await saveHours(me.id, hours);
    } else if (body.action === "done") {
      const pay = parsePay(body.method, body.code, body.rest);
      if (!pay) return fail(NO_PAY);
      await completeBooking(String(body.id), pence, pay, me.id);
    }
    else if (body.action === "walkin") {
      const service = allServices.find((s) => s.id === body.service);
      if (!service) return fail("Choose a service.");
      const pay = parsePay(body.method, body.code, body.rest);
      if (!pay) return fail(NO_PAY);
      await addWalkIn(me.id, me.name, [service.name], pence, pay, String(body.customer ?? ""));
    } else return fail("Unknown action.");
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Refused) return fail(e.message, 409);
    console.error(e);
    return fail("Could not save. Please try again.", 502);
  }
}
