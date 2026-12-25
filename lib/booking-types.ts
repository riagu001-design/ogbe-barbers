export type Status = "new" | "confirmed" | "declined" | "cancelled" | "completed";
export type Booking = {
  id: string; created: string; status: Status;
  services: string[]; minutes: number; depositPence: number;
  staffId: string; staffName: string; date: string; time: string;
  payment: "deposit" | "full" | "salon"; customerId?: string; name: string; phone: string; email: string;
  paidPence?: number; paymentIntent?: string; refunded?: boolean; // online deposit
};

export const SLOTS = ["10:00 AM", "11:00 AM", "12:30 PM", "2:00 PM", "3:30 PM", "5:00 PM", "6:30 PM", "7:30 PM"];

export const toMinutes = (slot: string) => {
  const [, h, m, half] = slot.match(/(\d+):(\d+) (AM|PM)/)!;
  return ((Number(h) % 12) + (half === "PM" ? 12 : 0)) * 60 + Number(m);
};

// Date and time of day in Walsall, whatever the visitor's or server's clock zone.
export function ukNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

export const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

// Start times that are still ahead and finish before closing (Sunday 18:30, other days 20:30).
export function slotsFor(date: string, minutes: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  const now = ukNow();
  if (date < now.date || date > addDays(now.date, 90)) return [];
  const close = new Date(`${date}T12:00:00Z`).getUTCDay() === 0 ? 1110 : 1230;
  return SLOTS.filter((s) => toMinutes(s) + minutes <= close && (date > now.date || toMinutes(s) > now.minutes));
}

// A time is taken when a confirmed booking for the same person overlaps it.
export const clashes = (list: Booking[], staffId: string, date: string, time: string, minutes: number, skip = "") =>
  staffId !== "any" && list.some((b) => b.id !== skip && (b.status === "confirmed" || b.status === "completed") && b.staffId === staffId && b.date === date &&
    toMinutes(time) < toMinutes(b.time) + b.minutes && toMinutes(b.time) < toMinutes(time) + minutes);

// Who could take a time: the person asked for, or for "any" whoever is free with the fewest bookings that day.
// canWork says whether someone's hours cover the time. Returns undefined when nobody is free.
export function freeStaff(list: Booking[], ids: string[], canWork: (id: string) => boolean, date: string, time: string, minutes: number) {
  const load = (id: string) => list.filter((b) => b.staffId === id && b.date === date && (b.status === "confirmed" || b.status === "completed")).length;
  return ids.filter((id) => canWork(id) && !clashes(list, id, date, time, minutes)).sort((a, b) => load(a) - load(b))[0];
}

export const longDate = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
