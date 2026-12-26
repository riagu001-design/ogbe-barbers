import "server-only";
import { isLate, LATE_EXTRA_PENCE, type Booking } from "./booking-types";

// Emails the owner. A failed email never loses the booking or payment.
export async function emailOwner(subject: string, text: string) {
  const key = process.env.RESEND_API_KEY?.trim();
  const to = process.env.ALERT_EMAIL?.trim();
  if (!key || !to) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ from: process.env.ALERT_FROM?.trim() || "OGBE Bookings <onboarding@resend.dev>", to, subject, text })
    });
    if (!res.ok) console.error(`Owner email failed (${res.status})`, await res.text());
  } catch (e) {
    console.error("Owner email failed", e);
  }
}

export const alertOwner = (b: Booking) => emailOwner(
  `${b.status === "confirmed" ? "New booking (confirmed)" : "New booking request"}: ${b.date} at ${b.time}`,
  `${b.name} (${b.phone}) ${b.status === "confirmed" ? "booked" : "asked for"} ${b.services.join(", ")} with ${b.staffName} on ${b.date} at ${b.time}.${isLate(b.time) ? `\nLate night: add £${LATE_EXTRA_PENCE / 100} to the price.` : ""}${b.paidPence ? `\nDeposit paid online: £${b.paidPence / 100}.` : ""}\n\n${b.status === "confirmed" ? "See or cancel" : "Confirm or decline"}: https://ogbebarber.co.uk/admin\nReference ${b.id}`
);
