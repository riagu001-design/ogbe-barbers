import "server-only";
import { createHmac, randomBytes, randomInt, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { secret } from "./auth";
import { change, hashOf, read, Refused } from "./staff";
import { r2 } from "./team";
import { REFERRAL_POINTS, type Membership, type Package, type PointLine, type PublicCustomer } from "./package-types";

export const CUSTOMER_COOKIE = "ogbe_customer";
type Customer = Omit<PublicCustomer, "number" | "since" | "photo"> & { number?: string; photo?: string; referredBy?: string; salt: string; hash: string; fails: number; lockedUntil: number; created: string };
const PEOPLE = "customers/accounts.json", PACKAGES = "customers/packages.json";

const load = async () => (await read<Customer[]>(PEOPLE, [])).data;
const edit = (fn: (list: Customer[]) => Customer[]) => change<Customer[]>(PEOPLE, [], fn);
// Accounts made before numbers existed get one worked out from their ID.
const numberOf = (c: Customer) => c.number ?? `OGBE-${100000 + (parseInt(c.id.slice(0, 8), 16) % 900000)}`;
const publicOf = (c: Customer): PublicCustomer => ({ id: c.id, name: c.name, email: c.email, phone: c.phone, points: c.points, membership: c.membership, number: numberOf(c), since: c.created.slice(0, 10), photo: c.photo ?? "" });
const patch = (id: string, fn: (c: Customer) => Customer) => edit((list) => {
  if (!list.some((c) => c.id === id)) throw new Refused("That account no longer exists. Refresh the page.");
  return list.map((c) => (c.id === id ? fn(c) : c));
});

export const getCustomers = async () => (await load()).map(publicOf);
export const getPackages = async () => (await read<Package[]>(PACKAGES, [])).data;
export const editPackages = (fn: (list: Package[]) => Package[]) => change<Package[]>(PACKAGES, [], fn);

const sign = (v: string) => createHmac("sha256", secret()).update(`customer:${v}`).digest("hex");
function session(c: Customer) {
  const exp = String(Date.now() + 14 * 864e5);
  return `${c.id}.${exp}.${sign(`${c.id}.${exp}.${c.salt}`)}`;
}
const newPassword = (password: string) => {
  if (password.length < 8 || password.length > 100) throw new Refused("Use a password of at least 8 characters.");
  const salt = randomBytes(16).toString("hex");
  return { salt, hash: hashOf(password, salt), fails: 0, lockedUntil: 0 };
};

export async function signUp(name: string, email: string, phone: string, password: string, friend = "") {
  if (!process.env.ADMIN_PASSWORD) throw new Refused("Accounts are not available yet.");
  if (name.length < 2) throw new Refused("Please enter your name.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Refused("Please enter a valid email address.");
  if (!/^\+?[0-9 ()-]{10,20}$/.test(phone)) throw new Refused("Please enter a full telephone number.");
  const customer: Customer = { id: randomBytes(9).toString("hex"), name, email, phone, points: [], membership: null, created: new Date().toISOString(), ...newPassword(password) };
  await edit((list) => {
    if (list.some((c) => c.email === email)) throw new Refused("There is already an account for that email. Sign in, or ask the salon to reset your password.");
    const today = customer.created.slice(0, 10);
    if (list.filter((c) => c.created.startsWith(today)).length >= 50 || list.length >= 5000) throw new Refused("We cannot open more accounts today. Please call 07501 774197.");
    if (friend) {
      customer.referredBy = list.find((c) => numberOf(c) === friend.toUpperCase())?.id;
      if (!customer.referredBy) throw new Refused("We could not find that friend's member number. Check it or leave it empty.");
    }
    const used = new Set(list.map(numberOf));
    do customer.number = `OGBE-${randomInt(100000, 1000000)}`; while (used.has(customer.number));
    return [...list, customer];
  });
  return session(customer);
}

export async function signIn(email: string, password: string) {
  const c = (await load()).find((x) => x.email === email);
  if (!c || !process.env.ADMIN_PASSWORD) return null;
  if (c.lockedUntil > Date.now()) throw new Refused("Too many wrong tries. Wait 15 minutes and try again.");
  const ok = timingSafeEqual(Buffer.from(hashOf(password, c.salt)), Buffer.from(c.hash));
  if (!ok || c.fails) await patch(c.id, (x) => {
    const fails = ok ? 0 : x.fails + 1;
    return { ...x, fails: fails % 5, lockedUntil: fails >= 5 ? Date.now() + 15 * 60_000 : 0 };
  });
  return ok ? session(c) : null;
}

export async function currentCustomer(): Promise<PublicCustomer | null> {
  if (!process.env.ADMIN_PASSWORD) return null;
  const [id, exp, sig] = ((await cookies()).get(CUSTOMER_COOKIE)?.value ?? "").split(".");
  if (!sig || !(Number(exp) > Date.now())) return null;
  const c = (await load()).find((x) => x.id === id);
  if (!c) return null;
  const good = sign(`${id}.${exp}.${c.salt}`);
  return sig.length === good.length && timingSafeEqual(Buffer.from(sig), Buffer.from(good)) ? publicOf(c) : null;
}

export const resetPassword = (id: string, password: string) => { const next = newPassword(password); return patch(id, (c) => ({ ...c, ...next })); };
// Customer photos are private: only that customer and the owner can fetch them.
const photoKey = (id: string) => `customers/photos/${id}.jpg`;
export const readCustomerPhoto = (id: string) => r2("GET", photoKey(id));
export async function saveCustomerPhoto(id: string, bytes: ArrayBuffer) {
  await r2("PUT", photoKey(id), bytes, "image/jpeg");
  await patch(id, (c) => ({ ...c, photo: `/api/customer/photo?id=${id}&v=${Date.now()}` }));
}
export async function deleteCustomer(id: string) {
  if (!(await load()).some((c) => c.id === id)) return;
  await r2("DELETE", photoKey(id));
  await edit((list) => list.filter((c) => c.id !== id));
}
export const setMembership = (id: string, membership: Membership | null) => patch(id, (c) => ({ ...c, membership }));

// A referred customer's first paid booking also earns bonus points for them and for the friend who sent them.
export const addPoints = (id: string, line: PointLine) => edit((list) => {
  const me = list.find((c) => c.id === id);
  if (!me || me.points.some((p) => p.id === line.id)) return list;
  const friend = line.id.startsWith("b-") && !me.points.some((p) => p.id.startsWith("ref-")) ? list.find((c) => c.id === me.referredBy) : undefined;
  const bonus = (note: string): PointLine => ({ id: `ref-${line.id}`, date: line.date, points: REFERRAL_POINTS, note });
  return list.map((c) => c.id === id ? { ...c, points: [...c.points, line, ...(friend ? [bonus("Welcome bonus: a friend referred you")] : [])] }
    : friend && c.id === friend.id ? { ...c, points: [...c.points, bonus("Referral bonus: your friend visited")] } : c);
});
export const removePoints = (lineId: string) => edit((list) => list.map((c) => ({ ...c, points: c.points.filter((p) => p.id !== lineId && p.id !== `ref-${lineId}`) })));
export const redeem = (id: string, reward: Package, date: string) => patch(id, (c) => {
  if (c.points.reduce((n, p) => n + p.points, 0) < reward.points) throw new Refused("Not enough points for that reward.");
  return { ...c, points: [...c.points, { id: `r-${randomBytes(6).toString("hex")}`, date, points: -reward.points, note: `Claimed: ${reward.name}` }] };
});
