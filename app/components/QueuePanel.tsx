"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { waitText, type Ticket } from "@/lib/queue-types";
import Done from "./Done";
import { post } from "./money";
import QueueFields, { emptyJoin, Face, type Chair } from "./QueueFields";

type Row = Omit<Ticket, "key"> & { wait: number | null };

// The queue as the team sees it. Without meId it is the owner's view.
export default function QueuePanel({ team, meId }: { team: Chair[]; meId?: string }) {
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

  const chair = (id: string) => team.find((m) => m.id === id);

  return (
    <section className="booking-group q-desk">
      <div className="q-desk-head">
        <h2>Walk-in queue</h2>
        <p className="q-live on">Updates by itself</p>
      </div>
      <dl className="q-stats">
        <div><dt>Waiting</dt><dd>{waiting.length}</dd></div>
        <div><dt>In the chair</dt><dd>{serving.length}</dd></div>
        <div><dt>Next number</dt><dd>{waiting[0]?.no ?? "–"}</dd></div>
      </dl>
      <details className="queue-add">
        <summary className="btn btn-primary">Check in a walk-in</summary>
        <form className="queue-form q-panel framed" onSubmit={async (e) => { e.preventDefault(); if (await send({ action: "add", ...form })) setForm(emptyJoin); }}>
          <QueueFields form={form} set={setForm} team={team} />
          <button className="btn btn-primary" disabled={busy}>Check in</button>
        </form>
      </details>
      {message && <p className="notice" role="alert">{message}</p>}
      {!items && <p className="q-empty">Loading the queue…</p>}
      {items && !items.length && <p className="q-empty">Nobody is in the queue.</p>}
      <ul className="q-cards">
        {[...serving, ...waiting].map((t) => (
          <li key={t.id} className={t.status === "serving" ? "now" : ""}>
            <span className="q-no">{t.no}</span>
            <div className="q-info">
              <h3>{t.name}</h3>
              <p>{t.service} · {t.minutes} mins{phone(t)}</p>
              <p className="q-tag">
                {t.status === "serving" ? <><Face who={chair(t.barber) ?? { name: t.barberName }} />In the chair with {t.barberName}</> : <>{waitText(t.wait)} · wants {chair(t.want)?.name ?? "first available"}</>}
              </p>
            </div>
            {t.status === "serving" ? (!meId || t.barber === meId) && (
              <div className="q-acts">
                <Done suggested={t.pricePence} busy={busy} onDone={(amount, method) => send({ action: "finish", id: t.id, amount, method })} />
                <button type="button" className="q-link" disabled={busy} onClick={() => send({ action: "back", id: t.id })}>Back to waiting</button>
              </div>
            ) : (
              <div className="q-acts">
                {!meId && <select className="input-field" aria-label={`Who serves number ${t.no}`} value={pick[t.id] ?? (t.want === "any" ? "" : t.want)} onChange={(e) => setPick({ ...pick, [t.id]: e.target.value })}>
                  <option value="">Who is serving?</option>{team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>}
                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => send({ action: "start", id: t.id, barber: pick[t.id] ?? (t.want === "any" ? "" : t.want) })}>{meId ? "Serve now" : "Start"}</button>
                <button type="button" className="q-link" disabled={busy} onClick={() => window.confirm(`Remove ${t.name} from the queue?`) && send({ action: "remove", id: t.id })}>Remove</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
