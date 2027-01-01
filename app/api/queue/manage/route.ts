import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { ukNow } from "@/lib/booking-types";
import { changeQueue, estimate, getQueue } from "@/lib/queue";
import { addTicket } from "@/lib/queue-add";
import type { Ticket } from "@/lib/queue-types";
import { caught, fail } from "@/lib/respond";
import { addWalkIn, Refused, staffMember } from "@/lib/staff";
import { NO_PAY, parsePay } from "@/lib/staff-types";
import { getTeam } from "@/lib/team";

export const dynamic = "force-dynamic";

// A team member acts as themselves; the owner can act for anyone.
async function who(req: Request) {
  const owner = new URL(req.url).searchParams.get("as") === "owner";
  if (owner) return (await signedIn()) ? { me: null } : null;
  const me = await staffMember();
  return me ? { me } : null;
}

export async function GET(req: Request) {
  try {
    if (!(await who(req))) return fail("Please sign in again.", 401);
    const items = await getQueue();
    const { waits } = await estimate(items);
    return NextResponse.json({ items: items.filter((t) => t.status === "waiting" || t.status === "serving").map(({ key, ...t }) => ({ ...t, wait: waits.get(t.id) ?? null })) });
  } catch (e) {
    return caught(e);
  }
}

export async function POST(req: Request) {
  try {
    const user = await who(req);
    if (!user) return fail("Please sign in again.", 401);
    const body = await req.json().catch(() => ({}));
    const update = (from: Ticket["status"], fn: (t: Ticket, all: Ticket[]) => Ticket) => changeQueue((items) => {
      const found = items.find((t) => t.id === body.id);
      if (!found || found.status !== from) throw new Refused("The queue has changed. Please check it again.");
      if (user.me && from === "serving" && found.barber !== user.me.id) throw new Refused("Only the person serving them can do that.");
      return items.map((t) => (t === found ? fn(t, items) : t));
    });

    if (body.action === "add") await addTicket(body, false);
    else if (body.action === "start") {
      const barber = user.me ?? (await getTeam()).find((m) => m.id === body.barber);
      if (!barber) return fail("Choose who is serving them.");
      await update("waiting", (t, all) => {
        const busy = all.find((x) => x.status === "serving" && x.barber === barber.id);
        if (busy) throw new Refused(`Finish number ${busy.no} first.`);
        return { ...t, status: "serving", barber: barber.id, barberName: barber.name, started: ukNow().minutes };
      });
    } else if (body.action === "finish") {
      const pence = Math.round(Number(body.amount) * 100);
      if (!(pence >= 1 && pence <= 100_000)) return fail("Enter the amount paid, up to £1,000.");
      const pay = parsePay(body.method, body.code, body.rest);
      if (!pay) return fail(NO_PAY);
      let ticket: Ticket | undefined;
      // Marked done first, so two taps cannot record the money twice.
      await update("serving", (t) => { ticket = t; return { ...t, status: "done" }; });
      try {
        await addWalkIn(ticket!.barber, ticket!.barberName, [ticket!.service], pence, pay, ticket!.name);
      } catch (e) {
        await changeQueue((items) => items.map((t) => (t.id === ticket!.id ? { ...t, status: "serving" } : t)));
        throw e;
      }
    } else if (body.action === "back") await update("serving", (t) => ({ ...t, status: "waiting", barber: "", barberName: "" }));
    else if (body.action === "remove") await update("waiting", (t) => ({ ...t, status: "left" }));
    else return fail("Unknown action.");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return caught(e);
  }
}
