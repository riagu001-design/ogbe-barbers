"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toMinutes, type Booking } from "@/lib/booking-types";
import { allServices } from "@/lib/services";
import { startingPrice, type Entry, type Hours } from "@/lib/staff-types";
import { day, EntryList, HoursForm, post, Totals } from "../components/money";
import Done from "../components/Done";
import QueuePanel from "../components/QueuePanel";
import type { Chair } from "../components/QueueFields";

export default function Dashboard({ team, meId, name, today, bookings, open, entries, hours, hoursSet }: { team: Chair[]; meId: string; name: string; today: string; bookings: Booking[]; open: Pick<Booking, "id" | "date" | "time" | "services" | "minutes">[]; entries: Entry[]; hours: Hours; hoursSet: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [service, setService] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (body: object, done: string) => {
    setBusy(true);
    const problem = await post("/api/staff/me", body);
    setBusy(false);
    setMessage(problem || done);
    if (!problem) router.refresh();
    return !problem;
  };
  const list = [...bookings].sort((a, b) => a.date.localeCompare(b.date) || toMinutes(a.time) - toMinutes(b.time));

  const unassigned = [...open].sort((a, b) => a.date.localeCompare(b.date) || toMinutes(a.time) - toMinutes(b.time));

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Hello, {name}</h1><p>Your bookings, earnings and availability.</p></div>
        <div className="dash-actions">
          <button type="button" className="btn" onClick={() => router.refresh()}>Check for new</button>
          <button type="button" className="btn" onClick={async () => { await fetch("/api/staff/session", { method: "DELETE" }); window.location.reload(); }}>Sign out</button>
        </div>
      </div>
      {message && <p className="notice toast" role="status">{message}</p>}

      <QueuePanel team={team} meId={meId} />

      <section className="booking-group">
        <h2>Your bookings ({list.length})</h2>
        {!list.length && <p>No bookings with you at the moment.</p>}
        {list.some((b) => b.paidPence && !b.refunded && b.status !== "completed") && <p className="hint">Deposit paid online: {list.filter((b) => b.paidPence && !b.refunded && b.status !== "completed").map((b) => `${b.name} (£${b.paidPence! / 100})`).join(", ")}. Take it off what they pay, and record the full price.</p>}
        <ul className="owner-list">
          {list.map((b) => (
            <li key={b.id} className="admin-card">
              <div>
                <h3>{day(b.date)}, {b.time}</h3>
                <p><strong>{b.name}</strong> · <a href={`tel:${b.phone.replace(/[^0-9+]/g, "")}`}>{b.phone}</a></p>
                <p>{b.services.join(", ")} ({b.minutes} mins)</p>
                <p>{b.status === "confirmed" ? "Confirmed" : "Waiting for the owner to confirm"}</p>
              </div>
              {b.status === "confirmed" && b.date <= today && <Done suggested={startingPrice(b)} busy={busy} onDone={(a) => send({ action: "done", id: b.id, amount: a }, "Payment recorded.")} />}
            </li>
          ))}
        </ul>
      </section>

      {unassigned.length > 0 && (
        <section className="booking-group">
          <h2>Anyone available ({unassigned.length})</h2>
          <p>These customers did not choose a person. Ask the owner if you can take one.</p>
          <ul className="owner-list">
            {unassigned.map((b) => (
              <li key={b.id} className="admin-card">
                <div><h3>{day(b.date)}, {b.time}</h3><p>{b.services.join(", ")} ({b.minutes} mins)</p></div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="booking-group">
        <h2>Record a walk-in payment</h2>
        <p className="hint">Only for someone who was not in the queue.</p>
        <form className="admin-card walkin-form" onSubmit={async (e) => { e.preventDefault(); if (await send({ action: "walkin", service, amount }, "Walk-in recorded.")) { setService(""); setAmount(""); } }}>
          <label className="form-group"><span className="label">Service</span>
            <select className="input-field" required value={service} onChange={(e) => { setService(e.target.value); const s = allServices.find((x) => x.id === e.target.value); setAmount(s ? String(s.basePricePence / 100) : ""); }}>
              <option value="">Choose a service</option>
              {allServices.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.priceDisplay})</option>)}
            </select>
          </label>
          <label className="form-group"><span className="label">Amount paid (£)</span>
            <input type="number" min="0.01" max="1000" step="0.01" required inputMode="decimal" className="input-field" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <button className="btn btn-primary" disabled={busy}>Record payment</button>
        </form>
      </section>

      <section className="booking-group">
        <h2>Your earnings</h2>
        <Totals entries={entries} today={today}>{(shown) => <EntryList entries={shown} />}</Totals>
        <p className="hint">Recorded something wrong? Ask the owner to remove it.</p>
      </section>

      <section className="booking-group">
        <h2>Your availability</h2>
        {!hoursSet && <p className="notice">Not saved yet. Until you save, customers can book you at any opening time.</p>}
        <div className="admin-card"><HoursForm initial={hours} save={async (h) => { const problem = await post("/api/staff/me", { action: "hours", hours: h }); if (!problem) router.refresh(); return problem; }} /></div>
      </section>
    </div>
  );
}
