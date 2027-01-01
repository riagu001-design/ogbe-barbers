import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { secret } from "./auth";
import { getTeam, r2, storageReady } from "./team";
import { addPoints, removePoints } from "./customers";
import { changeBookings } from "./bookings";
import { ukNow, type Booking } from "./booking-types";
import { DEFAULT_SETTINGS, pounds, split, type Entry, type Hours, type Pay, type Settings } from "./staff-types";
import { cardKey, type GiftCard } from "./giftcard-types";
import { testMode } from "./stripe";

export class Refused extends Error {}
export const STAFF_COOKIE = "ogbe_staff";

export async function read<T>(key: string, empty: T): Promise<{ data: T; etag: string }> {
  const res = storageReady() ? await r2("GET", key) : null;
  return res ? { data: await res.json(), etag: (res.headers.get("etag") ?? "").replace(/^W\//, "") } : { data: empty, etag: "" };
}

// Saves only if nobody else saved in between.
export async function change<T>(key: string, empty: T, edit: (data: T) => T) {
  for (let attempt = 0; ; attempt++) {
    const { data, etag } = await read(key, empty);
    const next = edit(data);
    try {
      await r2("PUT", key, JSON.stringify(next), "application/json", etag ? { "If-Match": etag } : { "If-None-Match": "*" });
      return next;
    } catch (e) {
      if (attempt >= 5 || !String(e).includes("(412)")) throw e;
    }
  }
}

type Login = { salt: string; hash: string; fails: number; lockedUntil: number; locks?: number };
type Logins = Record<string, Login>;
const LOGINS = "staff/logins.json", HOURS = "staff/hours.json", MONEY = "staff/earnings.json", SETTINGS = "staff/settings.json";

export const getHours = async () => (await read<Record<string, Hours>>(HOURS, {})).data;
export const getEntries = async () => (await read<Entry[]>(MONEY, [])).data;
export const getSettings = async () => (await read<Settings>(SETTINGS, DEFAULT_SETTINGS)).data;
export const getLoginIds = async () => Object.keys((await read<Logins>(LOGINS, {})).data);
export const saveHours = (id: string, hours: Hours) => change<Record<string, Hours>>(HOURS, {}, (all) => ({ ...all, [id]: hours }));
export const saveSettings = (s: Settings) => change<Settings>(SETTINGS, DEFAULT_SETTINGS, () => s);

export const hashOf = (password: string, salt: string) => scryptSync(password, salt, 32).toString("hex");

export async function setPassword(id: string, password: string) {
  await change<Logins>(LOGINS, {}, (all) => {
    const next = { ...all };
    if (!password) delete next[id];
    else {
      const salt = randomBytes(16).toString("hex");
      next[id] = { salt, hash: hashOf(password, salt), fails: 0, lockedUntil: 0 };
    }
    return next;
  });
}

// Changing or removing a password changes the salt, which signs that person out everywhere.
const sign = (v: string) => createHmac("sha256", secret()).update(`staff:${v}`).digest("hex");

export async function logIn(id: string, password: string) {
  if (!process.env.ADMIN_PASSWORD || !(await read<Logins>(LOGINS, {})).data[id]) return null;
  // The try is counted before the password is checked, so guesses sent at the same time cannot slip past the lock.
  let login: Login | undefined;
  await change<Logins>(LOGINS, {}, (all) => {
    login = all[id];
    if (!login) return all;
    const wait = Math.ceil((login.lockedUntil - Date.now()) / 60_000);
    if (wait > 0) throw new Refused(`Too many wrong tries. Wait ${wait} ${wait === 1 ? "minute" : "minutes"}, or ask the owner for a new password.`);
    const fails = login.fails + 1, locks = login.locks ?? 0;
    // Five wrong tries lock the account: 15 minutes, doubling each time, up to a day.
    return { ...all, [id]: fails < 5 ? { ...login, fails } : { ...login, fails: 0, locks: locks + 1, lockedUntil: Date.now() + Math.min(15 * 2 ** locks, 1440) * 60_000 } };
  });
  if (!login || !timingSafeEqual(Buffer.from(hashOf(password, login.salt)), Buffer.from(login.hash))) return null;
  const { salt } = login;
  await change<Logins>(LOGINS, {}, (all) => (all[id]?.salt === salt ? { ...all, [id]: { ...all[id], fails: 0, locks: 0, lockedUntil: 0 } } : all));
  const exp = String(Date.now() + 14 * 864e5);
  return `${id}.${exp}.${sign(`${id}.${exp}.${salt}`)}`;
}

export async function staffMember() {
  if (!process.env.ADMIN_PASSWORD) return null;
  const [id, exp, sig] = ((await cookies()).get(STAFF_COOKIE)?.value ?? "").split(".");
  if (!sig || !(Number(exp) > Date.now())) return null;
  const login = (await read<Logins>(LOGINS, {})).data[id];
  if (!login) return null;
  const good = sign(`${id}.${exp}.${login.salt}`);
  if (sig.length !== good.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  return (await getTeam()).find((m) => m.id === id) ?? null;
}

const CARDS = "giftcards/cards.json";

// Takes money off a gift card for one job. Nothing is taken if the rest of the bill has no payment method.
async function takeFromCard(ref: string, key: string, due: number, hasRest: boolean) {
  let taken = 0;
  await change<GiftCard[]>(CARDS, [], (list) => {
    const card = list.find((c) => cardKey(c.code) === key && c.test === testMode());
    if (!card) throw new Refused("We cannot find that gift card. Check the code and try again.");
    if (card.uses.some((u) => u.ref === ref)) throw new Refused("That payment is already recorded.");
    if (!card.balancePence) throw new Refused("That gift card has nothing left on it.");
    taken = Math.min(card.balancePence, due);
    if (taken < due && !hasRest) throw new Refused(`Only ${pounds(card.balancePence)} is left on this card. Choose how the other ${pounds(due - taken)} was paid.`);
    return list.map((c) => (c === card ? { ...c, balancePence: c.balancePence - taken, uses: [...c.uses, { date: ukNow().date, pence: taken, ref }] } : c));
  });
  return taken;
}

const giveBack = (ref: string) => change<GiftCard[]>(CARDS, [], (list) => list.map((c) => {
  const use = c.uses.find((u) => u.ref === ref);
  return use ? { ...c, balancePence: c.balancePence + use.pence, uses: c.uses.filter((u) => u !== use) } : c;
}));

// prepaid is a deposit already paid online, which must not come off a gift card as well.
async function addEntry(e: Omit<Entry, "amountPence" | "taxPence" | "shopPence" | "workerPence" | "created" | "method" | "giftPence">, amountPence: number, pay: Pay, prepaid = 0) {
  if (!Number.isInteger(amountPence) || amountPence < 1 || amountPence > 100_000) throw new Refused("Enter the amount paid, up to £1,000.");
  const settings = await getSettings();
  const due = amountPence - prepaid;
  if (pay.code && due <= 0) throw new Refused("The deposit already covers this, so no gift card is needed.");
  const giftPence = pay.code ? await takeFromCard(e.id, pay.code, due, Boolean(pay.method)) : 0;
  const method = giftPence && giftPence === due ? (prepaid ? "card" : undefined) : pay.method;
  const entry: Entry = { ...e, method, ...(giftPence ? { giftPence } : {}), ...split(amountPence, settings), created: new Date().toISOString() };
  try {
    await change<Entry[]>(MONEY, [], (list) => {
      if (list.some((x) => x.id === entry.id)) throw new Refused("That payment is already recorded.");
      return [...list, entry];
    });
  } catch (err) {
    if (giftPence) await giveBack(e.id);
    throw err;
  }
}

// Records the money for a confirmed booking and marks it as done.
export async function completeBooking(bookingId: string, amountPence: number, pay: Pay, onlyStaff?: string) {
  let found: Booking | undefined;
  await changeBookings((list) => {
    found = list.find((b) => b.id === bookingId && (!onlyStaff || b.staffId === onlyStaff));
    if (!found || found.status !== "confirmed") throw new Refused("Only a confirmed booking can be marked as done. Refresh the page.");
    if (found.date > ukNow().date) throw new Refused("That appointment has not happened yet.");
    if (found.staffId === "any") throw new Refused("Choose who did this booking first.");
    return list;
  });
  const b = found!;
  await addEntry({ id: `b-${b.id}`, bookingId: b.id, source: "booking", staffId: b.staffId, staffName: b.staffName, date: b.date, services: b.services, customer: b.name }, amountPence, pay, b.refunded ? 0 : b.paidPence ?? 0);
  if (b.customerId) await addPoints(b.customerId, { id: `b-${b.id}`, date: b.date, points: Math.floor(amountPence / 100), note: b.services.join(", ") });
  await changeBookings((list) => list.map((x) => (x.id === b.id ? { ...x, status: "completed" } : x)));
}

export const addWalkIn = (staffId: string, staffName: string, services: string[], amountPence: number, pay: Pay, customer = "") =>
  addEntry({ id: `w-${crypto.randomUUID()}`, source: "walkin", staffId, staffName, date: ukNow().date, services, customer: customer.trim().slice(0, 40) }, amountPence, pay);

export async function removeEntry(id: string) {
  let gone: Entry | undefined;
  await change<Entry[]>(MONEY, [], (list) => {
    gone = list.find((e) => e.id === id);
    return list.filter((e) => e.id !== id);
  });
  if (gone?.giftPence) await giveBack(gone.id);
  if (gone?.bookingId) await removePoints(gone.id);
  if (gone?.bookingId) await changeBookings((list) => list.map((b) => (b.id === gone!.bookingId && b.status === "completed" ? { ...b, status: "confirmed" } : b)));
}
