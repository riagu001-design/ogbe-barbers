import Link from "next/link";
import { fulfil, type Paid } from "@/lib/payments";
import { hasStripe, testMode } from "@/lib/stripe";
import { longDate } from "@/lib/booking-types";
import { pounds } from "@/lib/staff-types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payment | OGBE Barbers & Salon", robots: { index: false } };

export default async function PaidPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const id = (await searchParams).session_id ?? "";
  let paid: Paid = null;
  if (hasStripe()) paid = await fulfil(id).catch((e) => { console.error(e); return null; });
  const card = paid?.kind === "gift" ? paid.card : undefined;
  const booking = paid?.kind === "booking" ? paid.booking : undefined;

  return (
    <div className="content-page-container">
      <div className="booking-success-box">
        {!paid && <>
          <h1>We could not confirm your payment yet</h1>
          <p>Please refresh this page in a minute. If it still shows, call 07501 774197 before paying again.</p>
        </>}
        {paid?.kind === "booking" && <>
          <h1>{booking?.status === "confirmed" ? "Booking confirmed" : "Deposit paid"}</h1>
          <p>{booking && <>Your reference is <strong>{booking.id}</strong>. </>}{booking?.status === "confirmed" ? "Your time is reserved. To change or cancel, call 07501 774197 at least 24 hours before. With less notice the deposit is not refunded." : "Your appointment is not booked until the salon confirms it by phone or WhatsApp. If the salon cannot take it, your deposit is refunded."}</p>
          {booking && <div className="ticket-details">
            <p><strong>Date and time:</strong> {longDate(booking.date)} at {booking.time}</p>
            <p><strong>Services:</strong> {booking.services.join(", ")}</p>
            <p><strong>With:</strong> {booking.staffName}</p>
            <p><strong>Paid:</strong> {pounds(booking.paidPence ?? 0)}. Pay the rest in the salon.</p>
          </div>}
        </>}
        {paid?.kind === "membership" && <>
          <h1>Welcome to membership</h1>
          <p>Your membership is active. Your card is on your account page.</p>
          <Link className="btn btn-primary" href="/account">See my card</Link>
        </>}
        {paid?.kind === "gift" && card && <>
          <h1>{card.emailed ? "Your e-gift card is on its way" : "Your gift card is ready"}</h1>
          {testMode() && <p className="notice">Test card: no money was taken.</p>}
          <div className="ticket-details">
            <p className="gift-code">{card.code}</p>
            <p><strong>Value:</strong> {pounds(card.balancePence)}</p>
            <p><strong>For:</strong> {card.to} · <strong>From:</strong> {card.from}</p>
            {card.message && <p>“{card.message}”</p>}
          </div>
          <p>{card.emailed ? `We emailed it to ${card.toEmail}, with a copy to you. Ask them to check their junk folder if they cannot see it.` : `Save this code now and send it to ${card.to}. They show it in the salon.`}</p>
          <a className="btn btn-primary" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${card.from} has sent you a ${pounds(card.amountPence)} OGBE Barbers & Salon gift card. Show this code in the salon, 14-16 Bridge Street, Walsall: ${card.code}${card.message ? `\n\n${card.message}` : ""}`)}`}>Send by WhatsApp</a>
        </>}
        <p><a href="/">Back to home</a></p>
      </div>
    </div>
  );
}
