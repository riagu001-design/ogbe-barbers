"use client";
import { useState } from "react";
import { toMinutes, type Booking, type Status } from "@/lib/booking-types";
import { startingPrice } from "@/lib/staff-types";
import Done from "../components/Done";

const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const order = (a: Booking, b: Booking) => a.date.localeCompare(b.date) || toMinutes(a.time) - toMinutes(b.time);
const PAY = { deposit: "Wants to pay a deposit", full: "Wants to pay in full", salon: "Paying at the salon" };

function whatsapp(b: Booking) {
  const digits = b.phone.replace(/\D/g, "").replace(/^00/, "").replace(/^0/, "44");
  const when = `${day(b.date)} at ${b.time}`;
  const message = b.status === "completed" ? `Hello ${b.name}, thank you for visiting OGBE.`
    : b.status === "confirmed" ? `Hello ${b.name}, your OGBE booking for ${b.services.join(", ")} on ${when} is confirmed.`
    : b.status === "new" ? `Hello ${b.name}, this is OGBE about your booking request for ${when}.`
    : `Hello ${b.name}, sorry, OGBE cannot take your booking on ${when}. Please call 07501 774197 to arrange another time.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export default function Bookings({ initial, today, team }: { initial: Booking[]; today: string; team: { id: string; name: string }[] }) {
  const [list, setList] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const send = async (method: "GET" | "PATCH" | "DELETE", query: string, done: string) => {
    if (method === "GET") return window.location.reload();
    setBusy(true);
    setMessage("");
    const res = await fetch(`/api/admin/bookings?${query}`, { method }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy(false);
    if (!data?.bookings) return setMessage(data?.error ?? "Could not save. Please try again.");
    setList(data.bookings);
    setMessage(done);
  };

  const act = (b: Booking, status: Status, done: string) => send("PATCH", `id=${b.id}&status=${status}`, done);
  const upcoming = list.filter((b) => b.date >= today).sort(order);
  const groups: [string, Booking[], string][] = [
    ["Waiting for you", upcoming.filter((b) => b.status === "new"), "No new requests."],
    ["Confirmed", upcoming.filter((b) => b.status === "confirmed"), "Nothing confirmed yet."],
    ["Past, still to mark as done", list.filter((b) => b.date < today && b.status === "confirmed").sort(order), "Nothing waiting."],
    ["Declined, cancelled and past", list.filter((b) => (b.date < today && b.status !== "confirmed") || b.status === "declined" || b.status === "cancelled" || b.status === "completed").sort(order).reverse(), "Nothing here."]
  ];

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Bookings</h1><p>Confirm or decline each request, then tell the customer on WhatsApp or by phone.</p></div>
        <div className="dash-actions">
          <button type="button" className="btn btn-primary" onClick={() => send("GET", "", "")}>Check for new</button>
          <a className="btn btn-primary" href="/admin/queue">Walk-in check-in</a>
          <a className="btn" href="/admin/staff">Staff and earnings</a>
          <a className="btn" href="/admin/members">Members and rewards</a>
          <a className="btn" href="/admin/applications">Job applications</a>
          <a className="btn" href="/admin/gift-cards">Gift cards</a>
          <a className="btn" href="/admin/services">Service photos</a>
          <a className="btn" href="/admin/gallery">Gallery photos</a>
          <a className="btn" href="/admin/team">Edit team</a>
          <a className="btn" href="/admin/video">Home page video</a>
        </div>
      </div>
      {message && <p className="notice" role="status">{message}</p>}
      {groups.map(([title, items, empty]) => (
        <section key={title} className="booking-group">
          <h2>{title} ({items.length})</h2>
          {!items.length && <p>{empty}</p>}
          <ul className="owner-list">
            {items.map((b) => (
              <li key={b.id} className="admin-card">
                <div>
                  <h3>{day(b.date)}, {b.time}</h3>
                  <p><strong>{b.name}</strong> · {b.phone} · {b.email}</p>
                  <p>{b.services.join(", ")} with {b.staffName} ({b.minutes} mins)</p>
                  <p>{b.paidPence ? (b.refunded ? "Deposit refunded" : `£${b.paidPence / 100} deposit paid online`) : PAY[b.payment]} · Ref {b.id}{b.status === "declined" || b.status === "cancelled" || b.status === "completed" ? ` · ${b.status === "completed" ? "done" : b.status}` : ""}</p>
                </div>
                <div className="owner-actions">
                  {(b.status === "new" || (b.status === "confirmed" && b.staffName === "Anyone available")) && (
                    <select className="input-field date-field" aria-label="Who will do this booking" value={b.staffId} disabled={busy} onChange={(e) => send("PATCH", `id=${b.id}&staff=${e.target.value}`, "Barber updated.")}>
                      {b.staffId === "any" && <option value="any">Choose barber</option>}
                      {team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  )}
                  {b.status === "confirmed" && b.date <= today && b.staffId !== "any" && <Done suggested={startingPrice(b)} busy={busy} onDone={(a, pay) => send("PATCH", `id=${b.id}&done=${encodeURIComponent(a)}&${new URLSearchParams(pay)}`, "Payment recorded.")} />}
                  {b.date >= today && b.status === "new" && <>
                    {b.staffId !== "any" || <span className="time-sub">Choose a barber, then confirm.</span>}
                    <button type="button" className="btn btn-primary" disabled={busy || b.staffId === "any"} onClick={() => act(b, "confirmed", "Confirmed. Now tell the customer.")}>Confirm</button>
                    <button type="button" className="btn" disabled={busy} onClick={() => act(b, "declined", "Declined. Now tell the customer.")}>Decline</button>
                  </>}
                  {b.date >= today && b.status === "confirmed" && <button type="button" className="btn" disabled={busy} onClick={() => window.confirm(`Cancel ${b.name}'s booking?`) && act(b, "cancelled", "Cancelled. Now tell the customer.")}>Cancel booking</button>}
                  {b.paidPence && !b.refunded && (b.status === "declined" || b.status === "cancelled") ? <button type="button" className="btn btn-primary" disabled={busy} onClick={() => window.confirm(`Send £${b.paidPence! / 100} back to ${b.name}?`) && send("PATCH", `id=${b.id}&refund=1`, "Deposit refunded.")}>Refund deposit</button> : null}
                  <a className="btn" href={whatsapp(b)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  <a className="btn" href={`tel:${b.phone.replace(/[^0-9+]/g, "")}`}>Call</a>
                  {((b.date < today && b.status !== "confirmed") || b.status === "declined" || b.status === "cancelled" || b.status === "completed") && <button type="button" className="btn" disabled={busy} onClick={() => window.confirm("Delete this record for good?") && send("DELETE", `id=${b.id}`, "Deleted.")}>Delete</button>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
