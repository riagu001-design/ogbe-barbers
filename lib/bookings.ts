import "server-only";
import { r2 } from "./team";
import { addDays, ukNow, type Booking } from "./booking-types";

const DATA = "bookings/bookings.json";

async function load(): Promise<{ list: Booking[]; etag: string }> {
  const res = await r2("GET", DATA);
  return res ? { list: await res.json(), etag: (res.headers.get("etag") ?? "").replace(/^W\//, "") } : { list: [], etag: "" };
}

export const getBookings = async () => (await load()).list;

// Saves only if nobody else saved in between, so two customers can't overwrite each other.
export async function changeBookings(change: (list: Booking[]) => Booking[]) {
  for (let attempt = 0; ; attempt++) {
    const { list, etag } = await load();
    const oldest = addDays(ukNow().date, -90); // customer details are not kept for ever
    const next = change(list).filter((b) => b.date >= oldest);
    try {
      await r2("PUT", DATA, JSON.stringify(next), "application/json", etag ? { "If-Match": etag } : { "If-None-Match": "*" });
      return next;
    } catch (e) {
      if (attempt >= 5 || !String(e).includes("(412)")) throw e;
    }
  }
}
