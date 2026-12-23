import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { changeBookings } from "@/lib/bookings";
import { clashes, type Status } from "@/lib/booking-types";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
class Refused extends Error {}

async function handle(req: Request) {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  const q = new URL(req.url).searchParams;
  const id = q.get("id");
  const status = q.get("status") as Status;
  try {
    const bookings = await changeBookings((list) => {
      if (req.method === "DELETE") return list.filter((b) => b.id !== id);
      const found = list.find((b) => b.id === id);
      if (!found || !["new", "confirmed", "declined", "cancelled"].includes(status)) throw new Refused("That booking no longer exists. Refresh the page.");
      if (status === "confirmed" && clashes(list, found.staffId, found.date, found.time, found.minutes, found.id)) throw new Refused(`${found.staffName} already has a confirmed booking at that time.`);
      return list.map((b) => (b.id === id ? { ...b, status } : b));
    });
    return NextResponse.json({ bookings });
  } catch (e) {
    if (e instanceof Refused) return fail(e.message, 409);
    console.error(e);
    return fail("Could not save. Please try again.", 502);
  }
}

export const PATCH = handle;
export const DELETE = handle;
