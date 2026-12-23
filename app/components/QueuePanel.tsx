"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { waitText, type Ticket } from "@/lib/queue-types";
import Done from "./Done";
import { post } from "./money";
import QueueFields, { emptyJoin } from "./QueueFields";

type Row = Omit<Ticket, "key"> & { wait: number | null };

// The queue as the team sees it. Without meId it is the owner's view.
export default function QueuePanel({ team, meId }: { team: { id: string; name: string }[]; meId?: string }) {
  const url = `/api/queue/manage${meId ? "" : "?as=owner"}`;
  const [items, setItems] = useState<Row[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(emptyJoin);
  const [pick, setPick] = useState<Record<string, string>>({});

  const router = useRouter();

  const load = useCallback(async () => {
    const res = await fetch(url, { cache: "no-store" }).catch(() => null);
    if (res?.ok) setItems((await res.json()).items);
  }, [url]);
  useEffect(() => { load(); const t = setInterval(load, 10_000); return () => clearInterval(t); }, [load]);

  const send = async (body: object) => {
    setBusy(true); setMessage("");
    const problem = await post(url, body);
    setMessage(problem);
    await load();
    router.refresh(); // so a finished payment shows in the earnings on the same page
    setBusy(false);
    return !problem;
  };

  const serving = items?.filter((t) => t.status === "serving") ?? [];
  const waiting = items?.filter((t) => t.status === "waiting") ?? [];
  const phone = (t: Row) => t.phone && <> · <a href={`tel:${t.phone.replace(/[^0-9+]/g, "")}`}>{t.phone}</a></>;

  return (
    <section className="booking-group">
      <h2>Live queue ({waiting.length} waiting)</h2>
      {message && <p className="notice" role="alert">{message}</p>}
      {!items && <p>Loading the queue…</p>}
      {items && !items.length && <p>Nobody is in the queue.</p>}
      <ul className="owner-list">
        {[...serving, ...waiting].map((t) => (
          <li key={t.id} className="admin-card">
            <div>
              <h3>{t.no}. {t.name}</h3>
              <p>{t.service}{phone(t)}</p>
              <p>{t.status === "serving" ? `In the chair with ${t.barberName}` : `${waitText(t.wait)} · wants ${team.find((m) => m.id === t.want)?.name ?? "first available"}`}</p>
            </div>
            {t.status === "serving" ? (!meId || t.barber === meId) && (
              <div className="owner-actions">
                <Done suggested={t.pricePence} busy={busy} onDone={(amount) => send({ action: "finish", id: t.id, amount })} />
                <button type="button" className="btn" disabled={busy} onClick={() => send({ action: "back", id: t.id })}>Back to waiting</button>
              </div>
            ) : (
              <div className="owner-actions">
                {!meId && <select className="input-field date-field" aria-label={`Who serves number ${t.no}`} value={pick[t.id] ?? (t.want === "any" ? "" : t.want)} onChange={(e) => setPick({ ...pick, [t.id]: e.target.value })}>
                  <option value="">Who is serving?</option>{team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>}
                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => send({ action: "start", id: t.id, barber: pick[t.id] ?? (t.want === "any" ? "" : t.want) })}>{meId ? "Serve now" : "Start"}</button>
                <button type="button" className="btn" disabled={busy} onClick={() => window.confirm(`Remove ${t.name} from the queue?`) && send({ action: "remove", id: t.id })}>Remove</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <details className="queue-add">
        <summary className="btn">Add a walk-in to the queue</summary>
        <form className="admin-card walkin-form" onSubmit={async (e) => { e.preventDefault(); if (await send({ action: "add", ...form })) setForm(emptyJoin); }}>
          <QueueFields form={form} set={setForm} team={team} />
          <button className="btn btn-primary" disabled={busy}>Add to queue</button>
        </form>
      </details>
    </section>
  );
}
