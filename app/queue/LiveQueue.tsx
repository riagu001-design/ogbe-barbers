"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { waitText, type PublicQueue } from "@/lib/queue-types";
import QueueFields, { emptyJoin, type Chair } from "../components/QueueFields";

const STORE = "ogbe-queue-ticket";

// checkIn is the page the salon's QR code opens: the form comes first.
export default function LiveQueue({ team, checkIn }: { team: Chair[]; checkIn?: boolean }) {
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
    <div className={`content-page-container q-page ${checkIn ? "checkin" : ""}`}>
      <header className="q-hero">
        <p className={`q-live ${queue?.open ? "on" : ""}`}>{!queue ? "Connecting" : queue.open ? "Live now" : "Closed for now"}</p>
        <h1>{checkIn ? "Check in" : "The Queue"}</h1>
        <p>{checkIn ? "Welcome. Add your details to get your queue number." : "Join from your phone and arrive as your chair comes free."}</p>
      </header>

      {queue?.open && (
        <dl className="q-stats">
          <div><dt>Waiting</dt><dd>{queue.waiting.length}</dd></div>
          <div><dt>In the chair</dt><dd>{queue.serving.length}</dd></div>
          <div><dt>Wait if you join now</dt><dd className="words">{waitText(queue.nextWait)}</dd></div>
        </dl>
      )}

      {me && (
        <div className="q-ticket" role="status">
          <p className="q-brand">OGBE Barbers &amp; Salon</p>
          <p className="q-label">Your number</p>
          <strong>{me.no}</strong>
          <h2>{me.status === "serving" ? `It is your turn with ${me.barberName}` : waitText(me.wait)}</h2>
          <ol className="q-steps">
            <li className="done">Joined</li>
            <li className={me.status === "serving" || me.ahead === 0 ? "done" : ""}>Next up</li>
            <li className={me.status === "serving" ? "done" : ""}>In the chair</li>
          </ol>
          {me.status === "waiting" && <div className="q-tear">
            <p>{me.ahead === 0 ? "You are first in line." : `${me.ahead} ahead of you.`} Times are estimates, so please stay close.</p>
            <button type="button" className="btn" onClick={async () => { if (!window.confirm("Leave the queue?")) return; await fetch(`/api/queue${ticket()}`, { method: "DELETE" }); localStorage.removeItem(STORE); load(); }}>Leave the queue</button>
          </div>}
        </div>
      )}

      {!queue ? <p className="q-empty">Loading the queue…</p> : (
        <div className="q-grid">
          <section className="q-panel">
            <h2>In the chair</h2>
            {!queue.serving.length && <p className="q-empty">No one from the queue right now.</p>}
            <ul className="q-list">{queue.serving.map((t) => <li className="now" key={t.no}><span className="q-no">{t.no}</span><strong>{t.name}</strong><span className="q-when">with {t.barberName}</span></li>)}</ul>
            <h2>Waiting</h2>
            {!queue.waiting.length && <p className="q-empty">No one is waiting.</p>}
            <ul className="q-list">{queue.waiting.map((t) => <li key={t.no}><span className="q-no">{t.no}</span><strong>{t.name}</strong><span className="q-when">{waitText(t.wait)}</span></li>)}</ul>
            {queue.booked.length > 0 && <><h2>Booked later today</h2><ul className="q-list booked">{queue.booked.map((b, i) => <li key={i}><strong>{b.time}</strong><span className="q-when">{b.staffName}</span></li>)}</ul></>}
          </section>

          {!me && (
            <section className="q-panel framed">
              <h2>{checkIn ? "Your details" : "Join the queue"}</h2>
              {!queue.open ? <p className="q-empty">The queue opens with the salon: Monday to Saturday 9:00 AM to 8:30 PM, Sunday 10:00 AM to 6:30 PM. <Link href="/book">Book a time instead</Link>.</p> : (
                <form className="queue-form" onSubmit={async (e) => {
                  e.preventDefault(); setBusy(true); setMessage("");
                  const res = await fetch("/api/queue", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }).catch(() => null);
                  const data = await res?.json().catch(() => null);
                  if (res?.ok) { localStorage.setItem(STORE, JSON.stringify(data)); setForm(emptyJoin); await load(); window.scrollTo({ top: 0 }); }
                  else setMessage(data?.error ?? "Could not join. Please try again.");
                  setBusy(false);
                }}>
                  <QueueFields form={form} set={setForm} team={team} phoneRequired />
                  <input type="checkbox" name="trap" checked={form.website !== ""} onChange={(e) => setForm({ ...form, website: e.target.checked ? "yes" : "" })} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
                  {message && <p className="notice" role="alert">{message}</p>}
                  <button className="btn btn-primary" disabled={busy}>{busy ? "Joining…" : checkIn ? "Check in" : "Join the queue"}</button>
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
