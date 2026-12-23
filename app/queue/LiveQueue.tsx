"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { waitText, type PublicQueue } from "@/lib/queue-types";
import QueueFields, { emptyJoin } from "../components/QueueFields";

const STORE = "ogbe-queue-ticket";

export default function LiveQueue({ team }: { team: { id: string; name: string }[] }) {
  const [queue, setQueue] = useState<PublicQueue | null>(null);
  const [form, setForm] = useState(emptyJoin);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const ticket = () => { const t = JSON.parse(localStorage.getItem(STORE) ?? "null"); return t ? `?${new URLSearchParams(t)}` : ""; };

  const load = useCallback(async () => {
    const res = await fetch(`/api/queue${ticket()}`, { cache: "no-store" }).catch(() => null);
    if (res?.ok) setQueue(await res.json());
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 10_000); return () => clearInterval(t); }, [load]);

  const me = queue?.me && (queue.me.status === "waiting" || queue.me.status === "serving") ? queue.me : null;

  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">WALK-INS</span>
        <h1>Live queue</h1>
        <p>See who is waiting and join from your phone. This page updates by itself.</p>
      </div>

      {me && (
        <div className="queue-me" role="status">
          <p>Your number</p>
          <strong>{me.no}</strong>
          <h2>{me.status === "serving" ? `It is your turn with ${me.barberName}` : waitText(me.wait)}</h2>
          {me.status === "waiting" && <>
            <p>{me.ahead === 0 ? "You are first in line." : `${me.ahead} ahead of you.`} Times are estimates, so please stay close.</p>
            <button type="button" className="btn" onClick={async () => { if (!window.confirm("Leave the queue?")) return; await fetch(`/api/queue${ticket()}`, { method: "DELETE" }); localStorage.removeItem(STORE); load(); }}>Leave the queue</button>
          </>}
        </div>
      )}

      {!queue ? <p>Loading the queue…</p> : (
        <div className="queue-grid">
          <section className="booking-group">
            <h2>In the chair</h2>
            {!queue.serving.length && <p>Nobody from the queue right now.</p>}
            <ul>{queue.serving.map((t) => <li className="statement-row" key={t.no}><span><strong>{t.no}</strong> {t.name}</span><span>with {t.barberName}</span></li>)}</ul>
            <h2>Waiting ({queue.waiting.length})</h2>
            {!queue.waiting.length && <p>No one is waiting.</p>}
            <ul>{queue.waiting.map((t) => <li className="statement-row" key={t.no}><span><strong>{t.no}</strong> {t.name}</span><span>{waitText(t.wait)}</span></li>)}</ul>
            {queue.booked.length > 0 && <><h3>Booked later today</h3><ul>{queue.booked.map((b, i) => <li className="statement-row" key={i}><span>{b.time}</span><span>{b.staffName}</span></li>)}</ul></>}
          </section>

          {!me && (
            <section className="booking-group">
              <h2>Join the queue</h2>
              {!queue.open ? <p className="notice">The queue opens with the salon: Monday to Saturday 9:00 AM to 8:30 PM, Sunday 10:00 AM to 6:30 PM. <Link href="/book">Book a time instead</Link>.</p> : (
                <form className="admin-card queue-form" onSubmit={async (e) => {
                  e.preventDefault(); setBusy(true); setMessage("");
                  const res = await fetch("/api/queue", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }).catch(() => null);
                  const data = await res?.json().catch(() => null);
                  if (res?.ok) { localStorage.setItem(STORE, JSON.stringify(data)); setForm(emptyJoin); await load(); window.scrollTo({ top: 0 }); }
                  else setMessage(data?.error ?? "Could not join. Please try again.");
                  setBusy(false);
                }}>
                  <QueueFields form={form} set={setForm} team={team} phoneRequired />
                  <input type="text" name="website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
                  {message && <p className="notice" role="alert">{message}</p>}
                  <button className="btn btn-primary" disabled={busy}>{busy ? "Joining…" : "Join the queue"}</button>
                  <p className="hint">Others see only your first name and number. See our <Link href="/privacy">Privacy Policy</Link>.</p>
                </form>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
