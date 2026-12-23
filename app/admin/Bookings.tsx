"use client";
import { useState } from "react";
import { toMinutes, type Booking, type Status } from "@/lib/booking-types";

const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const order = (a: Booking, b: Booking) => a.date.localeCompare(b.date) || toMinutes(a.time) - toMinutes(b.time);
const PAY = { deposit: "Wants to pay a deposit", full: "Wants to pay in full", salon: "Paying at the salon" };

function whatsapp(b: Booking) {
  const digits = b.phone.replace(/\D/g, "").replace(/^00/, "").replace(/^0/, "44");
  const when = `${day(b.date)} at ${b.time}`;
  const message = b.status === "confirmed" ? `Hello ${b.name}, your OGBE booking for ${b.services.join(", ")} on ${when} is confirmed.`
    : b.status === "new" ? `Hello ${b.name}, this is OGBE about your booking request for ${when}.`
    : `Hello ${b.name}, sorry, OGBE cannot take your booking on ${when}. Please call 07501 774197 to arrange another time.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export default function Bookings({ initial, today }: { initial: Booking[]; today: string }) {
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
    ["Declined, cancelled and past", list.filter((b) => b.date < today || b.status === "declined" || b.status === "cancelled").sort(order).reverse(), "Nothing here."]
  ];

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Bookings</h1><p>Confirm or decline each request, then tell the customer on WhatsApp or by phone.</p></div>
        <div className="dash-actions">
          <button type="button" className="btn btn-primary" onClick={() => send("GET", "", "")}>Check for new</button>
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
                  <p>{PAY[b.payment]} · Ref {b.id}{b.status === "declined" || b.status === "cancelled" ? ` · ${b.status}` : ""}</p>
                </div>
                <div className="owner-actions">
                  {b.date >= today && b.status === "new" && <>
                    <button type="button" className="btn btn-primary" disabled={busy} onClick={() => act(b, "confirmed", "Confirmed. Now tell the customer.")}>Confirm</button>
                    <button type="button" className="btn" disabled={busy} onClick={() => act(b, "declined", "Declined. Now tell the customer.")}>Decline</button>
                  </>}
                  {b.date >= today && b.status === "confirmed" && <button type="button" className="btn" disabled={busy} onClick={() => window.confirm(`Cancel ${b.name}'s booking?`) && act(b, "cancelled", "Cancelled. Now tell the customer.")}>Cancel booking</button>}
                  <a className="btn" href={whatsapp(b)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  <a className="btn" href={`tel:${b.phone.replace(/[^0-9+]/g, "")}`}>Call</a>
                  {(b.date < today || b.status === "declined" || b.status === "cancelled") && <button type="button" className="btn" disabled={busy} onClick={() => window.confirm("Delete this record for good?") && send("DELETE", `id=${b.id}`, "Deleted.")}>Delete</button>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
