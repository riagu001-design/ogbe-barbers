import "server-only";
import { getBookings } from "./bookings";
import { toMinutes, ukNow } from "./booking-types";
import { change, getHours, read } from "./staff";
import { getTeam } from "./team";
import type { Ticket } from "./queue-types";

type Queue = { date: string; items: Ticket[] };
const KEY = "queue/today.json";
const fresh = (q: Queue): Queue => (q.date === ukNow().date ? q : { date: ukNow().date, items: [] }); // yesterday's names are dropped

export const getQueue = async () => fresh((await read<Queue>(KEY, { date: "", items: [] })).data).items;
export const changeQueue = (edit: (items: Ticket[]) => Ticket[]) =>
  change<Queue>(KEY, { date: "", items: [] }, (q) => ({ date: ukNow().date, items: edit(fresh(q).items) }));

const sunday = () => new Date(`${ukNow().date}T12:00:00Z`).getUTCDay() === 0;
const opening = () => (sunday() ? [600, 1110] : [540, 1230]);
export const isOpen = () => { const [from, to] = opening(), now = ukNow().minutes; return now >= from && now < to; };
const clock = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

// Works out who is likely to be free when, allowing for people in the chair and confirmed appointments.
export async function estimate(items: Ticket[]) {
  const [team, hours, bookings] = await Promise.all([getTeam(), getHours(), getBookings()]);
  const { date, minutes: now } = ukNow();
  const chairs = team.filter((m) => m.visible).flatMap((m) => {
    const h = hours[m.id];
    const day = h?.week[(new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7];
    if (h && (h.off.includes(date) || !day!.on)) return [];
    const [from, to] = day ? [clock(day.start), clock(day.end)] : opening();
    if (now >= to) return [];
    const serving = items.find((t) => t.status === "serving" && t.barber === m.id);
    // Someone running over is given five more minutes.
    const free = Math.max(now, from, serving ? Math.max(serving.started + serving.minutes, now + 5) : 0);
    return [{ id: m.id, free, to, blocks: [] as [number, number][] }];
  });
  const booked = bookings.filter((b) => b.date === date && b.status === "confirmed" && toMinutes(b.time) + b.minutes > now)
    .sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
  for (const b of booked) {
    const start = toMinutes(b.time), end = start + b.minutes;
    const chair = b.staffId === "any" ? chairs.find((c) => !c.blocks.some(([s, e]) => start < e && s < end)) : chairs.find((c) => c.id === b.staffId);
    chair?.blocks.push([start, end]);
  }
  const waits = new Map<string, number | null>();
  for (const t of items.filter((x) => x.status === "waiting")) {
    let best: { chair: (typeof chairs)[number]; start: number } | undefined;
    for (const chair of chairs.filter((c) => t.want === "any" || c.id === t.want)) {
      let start = chair.free;
      for (const [s, e] of chair.blocks) if (start < e && s < start + t.minutes) start = e;
      if (start + t.minutes <= chair.to && (!best || start < best.start)) best = { chair, start };
    }
    if (best) best.chair.free = best.start + t.minutes;
    waits.set(t.id, best ? best.start - now : null);
  }
  return { waits, booked: booked.filter((b) => toMinutes(b.time) > now).map((b) => ({ time: b.time, staffName: b.staffName })) };
}
