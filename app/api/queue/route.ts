import { NextResponse } from "next/server";
import { changeQueue, estimate, getQueue, isOpen } from "@/lib/queue";
import { addTicket } from "@/lib/queue-add";
import type { PublicQueue, Ticket } from "@/lib/queue-types";
import { caught, fail } from "@/lib/respond";
import { storageReady } from "@/lib/team";

export const dynamic = "force-dynamic";
const first = (name: string) => name.split(/\s+/)[0];

// Public view: first names and ticket numbers only, never phone numbers.
export async function GET(req: Request) {
  if (!storageReady()) return fail("The queue is not available right now.", 503);
  try {
    const q = new URL(req.url).searchParams;
    const items = await getQueue();
    // A stand-in half-hour visit shows how long someone joining now would wait.
    const { waits, booked } = await estimate([...items, { id: "next", want: "any", minutes: 30, status: "waiting" } as Ticket]);
    const waiting = items.filter((t) => t.status === "waiting");
    const mine = items.find((t) => t.id === q.get("id") && t.key === q.get("key"));
    const view: PublicQueue = {
      open: isOpen(), nextWait: waits.get("next") ?? null, booked,
      serving: items.filter((t) => t.status === "serving").map((t) => ({ no: t.no, name: first(t.name), barberName: t.barberName })),
      waiting: waiting.map((t) => ({ no: t.no, name: first(t.name), wait: waits.get(t.id) ?? null })),
      me: mine ? { no: mine.no, status: mine.status, ahead: Math.max(0, waiting.indexOf(mine)), wait: waits.get(mine.id) ?? null, barberName: mine.barberName } : null
    };
    return NextResponse.json(view);
  } catch (e) {
    return caught(e);
  }
}

export async function POST(req: Request) {
  if (!storageReady()) return fail("The queue is not available right now.", 503);
  const body = await req.json().catch(() => ({}));
  if (String(body?.website ?? "")) return fail("Request refused."); // hidden field only bots fill in
  if (!isOpen()) return fail("The queue is open during opening hours only. You can book a time instead.", 409);
  try {
    const { id, key } = await addTicket(body ?? {}, true);
    return NextResponse.json({ id, key });
  } catch (e) {
    return caught(e);
  }
}

export async function DELETE(req: Request) {
  const q = new URL(req.url).searchParams;
  try {
    await changeQueue((items) => items.map((t) => (t.id === q.get("id") && t.key === q.get("key") && t.status === "waiting" ? { ...t, status: "left" } : t)));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return caught(e);
  }
}
