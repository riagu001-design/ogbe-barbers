import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { parseHours } from "@/lib/parse";
import { allServices } from "@/lib/services";
import { NO_PAY, parsePay } from "@/lib/staff-types";
import { addWalkIn, Refused, removeEntry, saveHours, saveSettings, setPassword } from "@/lib/staff";
import { getTeam } from "@/lib/team";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  try {
    const body = await req.json().catch(() => ({}));
    const member = async () => (await getTeam()).find((m) => m.id === body.id);
    if (body.action === "password") {
      const password = String(body.password ?? "");
      if (password && password.length !== 4) return fail("The password must be exactly 4 characters.");
      if (!(await member())) return fail("That profile no longer exists. Refresh the page.");
      await setPassword(body.id, password);
    } else if (body.action === "hours") {
      const hours = parseHours(body.hours);
      if (!hours) return fail("Check the hours: each working day needs a finish time after the start time.");
      if (!(await member())) return fail("That profile no longer exists. Refresh the page.");
      await saveHours(body.id, hours);
    } else if (body.action === "settings") {
      const taxPercent = Number(body.taxPercent);
      if (!Number.isFinite(taxPercent) || taxPercent < 0 || taxPercent > 100) return fail("Tax must be between 0 and 100%.");
      await saveSettings({ taxPercent });
    } else if (body.action === "walkin") {
      const who = await member(), service = allServices.find((s) => s.id === body.service), pay = parsePay(body.method, body.code, body.rest);
      if (!who) return fail("Choose who did the job.");
      if (!service) return fail("Choose a service.");
      if (!pay) return fail(NO_PAY);
      await addWalkIn(who.id, who.name, [service.name], Math.round(Number(body.amount) * 100), pay, String(body.customer ?? ""));
    } else if (body.action === "remove") await removeEntry(String(body.id));
    else return fail("Unknown action.");
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Refused) return fail(e.message, 409);
    console.error(e);
    return fail("Could not save. Please try again.", 502);
  }
}
