import { isLate, LATE_EXTRA_PENCE, toMinutes, type Booking } from "./booking-types";
import { cardKey } from "./giftcard-types";
import { allServices } from "./services";

export type Day = { on: boolean; start: string; end: string }; // "09:00"
export type Hours = { week: Day[]; off: string[] }; // week starts on Monday; off = dates not working
export type Settings = { taxPercent: number };
export type Entry = {
  id: string; created: string; staffId: string; staffName: string; date: string;
  services: string[]; amountPence: number; taxPence: number; shopPence: number; workerPence: number;
  source: "booking" | "walkin"; bookingId?: string; customer?: string; method?: Method;
  giftPence?: number; // the part paid with a gift card; method covers the rest
};
export type Method = "cash" | "card";
export const asMethod = (v: unknown): Method | undefined => (v === "cash" || v === "card" ? v : undefined);
export type Pay = { method?: Method; code?: string };
export function parsePay(method: unknown, code: unknown, rest: unknown): Pay | null {
  if (method === "gift") {
    const key = cardKey(String(code ?? "").slice(0, 200));
    return key ? { code: key, method: asMethod(rest) } : null;
  }
  return asMethod(method) ? { method: asMethod(method) } : null;
}
export const NO_PAY = "Choose cash, card or gift card. For a gift card, scan it or type the full code.";

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const DEFAULT_SETTINGS: Settings = { taxPercent: 12 };
export const blankHours = (): Hours => ({ week: DAY_NAMES.map((_, i) => ({ on: i < 6, start: i < 6 ? "09:00" : "10:00", end: i < 6 ? "20:30" : "18:30" })), off: [] });

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const startingPrice = (b: Booking) => allServices.filter((s) => b.services.includes(s.name)).reduce((n, s) => n + s.basePricePence, isLate(b.time) ? LATE_EXTRA_PENCE : 0);

// Every payment is three parts: one for the shop, two for the barber. Tax comes only out of the barber's two.
export function split(amountPence: number, s: Settings) {
  const shopPence = Math.round(amountPence / 3);
  const taxPence = Math.round(((amountPence - shopPence) * s.taxPercent) / 100);
  return { amountPence, taxPence, shopPence, workerPence: amountPence - shopPence - taxPence };
}

export const total = (list: Entry[]) => list.reduce((t, e) => ({
  amountPence: t.amountPence + e.amountPence, taxPence: t.taxPence + e.taxPence,
  shopPence: t.shopPence + e.shopPence, workerPence: t.workerPence + e.workerPence
}), { amountPence: 0, taxPence: 0, shopPence: 0, workerPence: 0 });

export function periods(today: string): [string, string, string][] {
  const at = new Date(`${today}T12:00:00Z`);
  const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
  const monday = iso(at.getTime() - ((at.getUTCDay() + 6) % 7) * 864e5);
  const month = `${today.slice(0, 7)}-01`;
  const lastEnd = iso(Date.parse(`${month}T12:00:00Z`) - 864e5);
  return [["Today", today, today], ["This week", monday, today], ["This month", month, today], ["Last month", `${lastEnd.slice(0, 7)}-01`, lastEnd], ["All time", "0000", "9999"]];
}

const clock = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

// Someone who has not set hours yet can be booked at any opening time.
export function works(h: Hours | undefined, date: string, time: string, minutes: number) {
  if (!h) return true;
  if (h.off.includes(date)) return false;
  const day = h.week[(new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7];
  // Late night is by appointment, so only days worked and days off apply.
  if (isLate(time)) return day.on;
  return day.on && toMinutes(time) >= clock(day.start) && toMinutes(time) + minutes <= clock(day.end);
}

// "Monday – Friday: 09:00 – 18:00", one line per run of matching days.
export function weekLines(h: Hours) {
  const lines: { from: number; to: number; hours: string }[] = [];
  h.week.forEach((d, i) => {
    if (!d.on) return;
    const hours = `${d.start} – ${d.end}`;
    const last = lines[lines.length - 1];
    if (last && last.to === i - 1 && last.hours === hours) last.to = i;
    else lines.push({ from: i, to: i, hours });
  });
  return lines.map((l) => `${DAY_NAMES[l.from]}${l.to > l.from ? ` – ${DAY_NAMES[l.to]}` : ""}: ${l.hours}`);
}
