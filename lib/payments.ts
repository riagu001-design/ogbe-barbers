import "server-only";
import { randomInt } from "crypto";
import { alertOwner, emailOwner } from "./alert";
import { changeBookings, getBookings } from "./bookings";
import { addDays, freeStaff, ukNow, type Booking, isLate } from "./booking-types";
import { getCustomers, setMembership } from "./customers";
import type { GiftCard } from "./giftcard-types";
import { emailBooking, emailGiftCard } from "./mail";
import { change, getHours, read } from "./staff";
import { works } from "./staff-types";
import { getTeam } from "./team";
import { DEPOSIT_PENCE, publishableKey, SITE, stripe, testMode } from "./stripe";

// What was chosen is held here until Stripe says it has been paid.
type Pending = { id: string; created: number } & (
  | { kind: "booking"; booking: Booking }
  | { kind: "gift"; gift: Pick<GiftCard, "amountPence" | "to" | "toEmail" | "from" | "message"> }
  | { kind: "membership"; customerId: string; packageId: string; name: string }
);
type NewPending = Pending extends infer P ? (P extends Pending ? Omit<P, "id" | "created"> : never) : never;
const PENDING = "payments/pending.json", CARDS = "giftcards/cards.json";

export const getCards = async () => (await read<GiftCard[]>(CARDS, [])).data.filter((c) => c.test === testMode());
export const editCards = (fn: (list: GiftCard[]) => GiftCard[]) => change<GiftCard[]>(CARDS, [], fn);

const EVENTS = ["checkout.session.completed", "checkout.session.async_payment_succeeded", "invoice.paid", "customer.subscription.deleted"];
let webhookReady = false;
// Asks Stripe to tell the site about payments, so nothing is lost if a customer closes the page early.
async function ensureWebhook() {
  if (webhookReady || !SITE.startsWith("https://")) return;
  const url = `${SITE}/api/stripe/webhook`;
  try {
    const list = await stripe<{ data: { url: string }[] }>("GET", "webhook_endpoints?limit=100");
    if (!list.data.some((w) => w.url === url)) await stripe("POST", "webhook_endpoints", { url, enabled_events: EVENTS });
    webhookReady = true;
    // Lets Apple Pay and Google Pay appear in the card form on our own pages.
    if (publishableKey()) await stripe("POST", "payment_method_domains", { domain_name: new URL(SITE).hostname }).catch(() => {});
  } catch (e) {
    console.error("Could not register the Stripe webhook", e);
  }
}

export async function checkout(item: NewPending, options: { name: string; details?: string; pence: number; email: string; back: string; every?: "month" | "year" }) {
  await ensureWebhook();
  const id = crypto.randomUUID();
  const dayAgo = Date.now() - 2 * 864e5;
  await change<Pending[]>(PENDING, [], (list) => [...list.filter((p) => p.created > dayAgo).slice(-300), { ...item, id, created: Date.now() } as Pending]);
  const metadata = { pending: id, ...(item.kind === "membership" ? { customerId: item.customerId } : {}) };
  const publishable = publishableKey();
  const done = `${SITE}/paid?session_id={CHECKOUT_SESSION_ID}`;
  const session = await stripe<{ url?: string; client_secret?: string }>("POST", "checkout/sessions", {
    mode: options.every ? "subscription" : "payment",
    customer_email: options.email || undefined,
    line_items: [{ quantity: 1, price_data: { currency: "gbp", unit_amount: options.pence, product_data: { name: options.name, description: options.details }, ...(options.every ? { recurring: { interval: options.every } } : {}) } }],
    metadata,
    ...(options.every ? { subscription_data: { metadata } } : {}),
    ...(publishable ? { ui_mode: "embedded_page", return_url: done } : { success_url: done, cancel_url: `${SITE}${options.back}` })
  }, undefined, publishable ? "2026-03-25.dahlia" : undefined);
  return publishable ? { clientSecret: session.client_secret, publishableKey: publishable } : { url: session.url };
}

const periodEnd = (sub: any): string => {
  const end = sub.items?.data?.[0]?.current_period_end ?? sub.current_period_end;
  return end ? new Date(end * 1000).toISOString().slice(0, 10) : addDays(ukNow().date, 31);
};

const newCode = () => {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const block = () => Array.from({ length: 4 }, () => letters[randomInt(letters.length)]).join("");
  return `OGBE-${block()}-${block()}`;
};

export type Paid = { kind: "booking"; booking?: Booking } | { kind: "gift"; card?: GiftCard } | { kind: "membership" } | null;

// Safe to run more than once for the same payment: the return page and Stripe's notice both call it.
export async function fulfil(sessionId: string): Promise<Paid> {
  if (!/^cs_[A-Za-z0-9_]{5,200}$/.test(sessionId)) return null;
  const s = await stripe<any>("GET", `checkout/sessions/${sessionId}`);
  if (s.status !== "complete" || s.payment_status === "unpaid") return null;
  const pending = (await read<Pending[]>(PENDING, [])).data.find((p) => p.id === s.metadata?.pending);
  let result: Paid = null;

  if (!pending) {
    // Already dealt with: show what was made.
    const card = (await getCards()).find((c) => c.sessionId === sessionId);
    if (card) return { kind: "gift", card };
    if (s.mode === "subscription" || s.metadata?.customerId) return { kind: "membership" };
    return { kind: "booking", booking: (await getBookings()).find((b) => b.paymentIntent && b.paymentIntent === s.payment_intent) };
  }

  if (pending.kind === "booking") {
    const paid: Booking = { ...pending.booking, paidPence: DEPOSIT_PENCE, paymentIntent: String(s.payment_intent ?? "") };
    const [team, hours] = await Promise.all([getTeam(), getHours()]);
    const ids = paid.staffId === "any" ? team.filter((m) => m.visible).map((m) => m.id) : team.filter((m) => m.visible && m.id === paid.staffId).map((m) => m.id);
    let added = false, booking = paid;
    await changeBookings((list) => {
      const old = list.find((b) => b.id === paid.id);
      added = !old;
      if (old) {
        booking = old;
        return list;
      }
      // Paying confirms the booking, unless it is late night or the time was taken while they paid: then the salon decides.
      const who = isLate(paid.time) ? undefined : freeStaff(list, ids, (id) => works(hours[id], paid.date, paid.time, paid.minutes), paid.date, paid.time, paid.minutes);
      booking = who ? { ...paid, status: "confirmed", staffId: who, staffName: team.find((m) => m.id === who)!.name } : paid;
      return [...list, booking];
    });
    if (added) await Promise.all([alertOwner(booking), booking.status === "confirmed" ? emailBooking(booking) : null]);
    result = { kind: "booking", booking };
  } else if (pending.kind === "gift") {
    let card: GiftCard = { ...pending.gift, code: newCode(), sessionId, created: ukNow().date, test: testMode(), balancePence: pending.gift.amountPence, uses: [], buyerEmail: s.customer_details?.email ?? "" };
    let added = false;
    await editCards((list) => {
      const old = list.find((c) => c.sessionId === sessionId);
      added = !old;
      if (old) card = old;
      return old ? list : [...list, card];
    });
    if (added && (await emailGiftCard(card))) {
      card = { ...card, emailed: true };
      await editCards((list) => list.map((c) => (c.code === card.code ? { ...c, emailed: true } : c)));
    }
    if (added) await emailOwner(`Gift card sold: £${card.amountPence / 100}`, `${card.from} bought a £${card.amountPence / 100} gift card for ${card.to} (${card.toEmail}).\nCode: ${card.code}${card.emailed ? "" : "\nThe card was NOT emailed to them. Send it from the Gift cards page."}\n\n${SITE}/admin/gift-cards`);
    result = { kind: "gift", card };
  } else {
    const subscription = s.subscription ? String(s.subscription) : undefined; // none for a one-off package
    const until = subscription ? periodEnd(await stripe("GET", `subscriptions/${subscription}`)) : "";
    const person = (await getCustomers()).find((c) => c.id === pending.customerId);
    if (person) {
      const old = person.membership?.subscriptionId;
      if (old !== subscription) await cancelSubscription(old); // never charge for two at once
      await setMembership(person.id, { packageId: pending.packageId, name: pending.name, status: "active", since: ukNow().date, until, subscriptionId: subscription });
      await emailOwner(`New paid member: ${pending.name}`, `A customer has paid for the ${pending.name} membership.\n\n${SITE}/admin/members`);
    } else await cancelSubscription(subscription);
    result = { kind: "membership" };
  }

  await change<Pending[]>(PENDING, [], (list) => list.filter((p) => p.id !== pending.id));
  return result;
}

// Monthly renewals move the end date on; a cancelled subscription ends the membership.
export async function subscriptionChanged(subscriptionId: string) {
  if (!/^sub_[A-Za-z0-9_]+$/.test(subscriptionId)) return;
  const sub = await stripe<any>("GET", `subscriptions/${subscriptionId}`);
  const person = (await getCustomers()).find((c) => c.id === sub.metadata?.customerId);
  const m = person?.membership;
  if (!person || !m || m.subscriptionId !== subscriptionId) return;
  if (sub.status === "canceled") await setMembership(person.id, null);
  else if (sub.status === "active") await setMembership(person.id, { ...m, status: "active", until: periodEnd(sub) });
}

const gone = (e: unknown) => (e as { status?: number }).status === 404;
// Stops future charges straight away.
export async function cancelSubscription(id?: string) {
  if (!id) return;
  try {
    const sub = await stripe<any>("GET", `subscriptions/${id}`);
    if (sub.status !== "canceled") await stripe("DELETE", `subscriptions/${id}`);
  } catch (e) {
    if (!gone(e)) throw e;
  }
}
// Stops renewing, but the customer keeps what they have already paid for.
export const stopRenewing = (id: string) => stripe("POST", `subscriptions/${id}`, { cancel_at_period_end: true });
