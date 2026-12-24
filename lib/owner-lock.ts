import "server-only";
import { change, Refused } from "./staff";

type Tries = { day: string; total: number; ips: Record<string, { fails: number; locks: number; until: number }> };
const KEY = "staff/owner-tries.json";
const empty: Tries = { day: "", total: 0, ips: {} };

// Each try is counted before the password is checked, so guesses sent together cannot slip past.
export async function countTry(ip: string) {
  const day = new Date().toISOString().slice(0, 10);
  await change<Tries>(KEY, empty, (old) => {
    const t = old.day === day ? old : { ...old, day, total: 0 };
    const me = t.ips[ip] ?? { fails: 0, locks: 0, until: 0 };
    if (me.until > Date.now()) throw new Refused(`Too many wrong tries. Wait ${Math.ceil((me.until - Date.now()) / 60_000)} minutes.`);
    if (t.total >= 50) throw new Refused("Too many wrong tries today. Owner sign-in is paused until tomorrow.");
    const fails = me.fails + 1;
    // Five wrong tries: 15 minutes, doubling each time, up to a day.
    const next = fails < 5 ? { ...me, fails } : { fails: 0, locks: me.locks + 1, until: Date.now() + Math.min(15 * 2 ** me.locks, 1440) * 60_000 };
    const ips = Object.fromEntries(Object.entries(t.ips).slice(-500));
    return { day, total: t.total + 1, ips: { ...ips, [ip]: next } };
  });
}

export async function rightPassword(ip: string) {
  await change<Tries>(KEY, empty, (t) => {
    const ips = { ...t.ips };
    delete ips[ip];
    return { ...t, total: Math.max(0, t.total - 1), ips };
  });
}
