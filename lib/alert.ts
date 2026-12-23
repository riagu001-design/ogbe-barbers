import "server-only";
import type { Booking } from "./booking-types";

// Emails the owner about a new request. A failed email never loses the booking.
export async function alertOwner(b: Booking) {
  const key = process.env.RESEND_API_KEY?.trim();
  const to = process.env.ALERT_EMAIL?.trim();
  if (!key || !to) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        from: process.env.ALERT_FROM?.trim() || "OGBE Bookings <onboarding@resend.dev>",
        to,
        subject: `New booking request: ${b.date} at ${b.time}`,
        text: `${b.name} (${b.phone}) asked for ${b.services.join(", ")} with ${b.staffName} on ${b.date} at ${b.time}.\n\nConfirm or decline: https://ogbe-barbers.vercel.app/admin\nReference ${b.id}`
      })
    });
    if (!res.ok) console.error(`Booking alert failed (${res.status})`, await res.text());
  } catch (e) {
    console.error("Booking alert failed", e);
  }
}
