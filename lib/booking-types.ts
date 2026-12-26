export type Status = "new" | "confirmed" | "declined" | "cancelled" | "completed";
export type Booking = {
  id: string; created: string; status: Status;
  services: string[]; minutes: number; depositPence: number;
  staffId: string; staffName: string; date: string; time: string;
  payment: "deposit" | "full" | "salon"; customerId?: string; name: string; phone: string; email: string;
  paidPence?: number; paymentIntent?: string; refunded?: boolean; // online deposit
};

export const SLOTS = ["10:00 AM", "11:00 AM", "12:30 PM", "2:00 PM", "3:30 PM", "5:00 PM", "6:30 PM", "7:30 PM"];

// Late night: Monday to Saturday, by appointment only, finished by 00:30. The salon confirms these itself.
export const LATE_SLOTS = ["9:00 PM", "9:30 PM", "10:00 PM", "10:30 PM", "11:00 PM", "11:30 PM", "12:00 AM"];
const LATE_CLOSE = 24 * 60 + 30;
export const LATE_EXTRA_PENCE = 500; // added once to each late night booking
export const isLate = (slot: string) => LATE_SLOTS.includes(slot);

// Minutes from the start of the booking's day. Midnight belongs to the evening before, so it counts as 24:00.
export const toMinutes = (slot: string) => {
  const [, h, m, half] = slot.match(/(\d+):(\d+) (AM|PM)/)!;
  const at = ((Number(h) % 12) + (half === "PM" ? 12 : 0)) * 60 + Number(m);
  return at < 6 * 60 ? at + 24 * 60 : at;
};

// Date and time of day in Walsall, whatever the visitor's or server's clock zone.
export function ukNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

export const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

// Start times that are still ahead and finish before closing (Sunday 18:30, other days 20:30), or by 00:30 for late night.
export function slotsFor(date: string, minutes: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  const now = ukNow();
  if (date < now.date || date > addDays(now.date, 90)) return [];
  const sunday = new Date(`${date}T12:00:00Z`).getUTCDay() === 0;
  const close = sunday ? 1110 : 1230;
  return [...SLOTS, ...(sunday ? [] : LATE_SLOTS)].filter((s) => toMinutes(s) + minutes <= (isLate(s) ? LATE_CLOSE : close) && (date > now.date || toMinutes(s) > now.minutes));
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
