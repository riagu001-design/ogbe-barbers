"use client";
import { useState } from "react";
import { DAY_NAMES, periods, pounds, total, type Entry, type Hours } from "@/lib/staff-types";

export const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

// Sends one change, then reloads the page data. Returns an error message, or "".
export async function post(url: string, body: object) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  if (res?.ok) return "";
  return ((await res?.json().catch(() => null))?.error as string) ?? "Could not save. Please try again.";
}

export function Totals({ entries, today, owner, children }: { entries: Entry[]; today: string; owner?: boolean; children?: (shown: Entry[]) => React.ReactNode }) {
  const list = periods(today);
  const [pick, setPick] = useState(2);
  const [, from, to] = list[pick];
  const shown = entries.filter((e) => e.date >= from && e.date <= to).sort((a, b) => b.created.localeCompare(a.created));
  const t = total(shown);
  return (
    <>
      <div className="dash-nav">{list.map(([name], i) => <button type="button" key={name} aria-pressed={pick === i} className={`dash-tab ${pick === i ? "active" : ""}`} onClick={() => setPick(i)}>{name}</button>)}</div>
      <div className="metrics-grid">
        {([["Customers paid", t.amountPence], ...(owner ? [["Shop share", t.shopPence] as const] : []), ["Tax (from barber)", t.taxPence], ["Barber take-home", t.workerPence]] as const).map(([label, value]) => (
          <div className="metric-box" key={label}><p>{label}</p><p className="metric-val">{pounds(value)}</p></div>
        ))}
      </div>
      {children?.(shown)}
    </>
  );
}

export const jobCount = (n: number) => `${n} ${n === 1 ? "job" : "jobs"}`;
export const byMethod = (list: Entry[]) => {
  const rest = (m?: string) => list.filter((e) => e.method === m).reduce((n, e) => n + e.amountPence - (e.giftPence ?? 0), 0);
  const gift = list.reduce((n, e) => n + (e.giftPence ?? 0), 0), other = rest(undefined);
  return `Cash ${pounds(rest("cash"))} · Card ${pounds(rest("card"))} · Gift cards ${pounds(gift)}${other ? ` · Not noted ${pounds(other)}` : ""}`;
};
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });

export function EntryList({ entries, owner, action }: { entries: Entry[]; owner?: boolean; action?: (e: Entry) => React.ReactNode }) {
  if (!entries.length) return <p>No payments recorded in this period.</p>;
  return (
    <ul>
      {entries.map((e) => (
        <li className="statement-row" key={e.id}>
          <span>{day(e.date)}{e.source === "walkin" && `, ${time(e.created)}`} · {e.staffName} · {e.customer && `${e.customer} · `}{e.services.join(", ")} ({e.source === "walkin" ? "walk-in" : "booking"}{e.giftPence ? `, gift card ${pounds(e.giftPence)}` : ""}{e.method && `, ${e.method}`})</span>
          <span>Paid {pounds(e.amountPence)} · {owner && `shop ${pounds(e.shopPence)} · `}tax {pounds(e.taxPence)} · barber take-home {pounds(e.workerPence)} {action?.(e)}</span>
        </li>
      ))}
    </ul>
  );
}

export function HoursForm({ initial, save }: { initial: Hours; save: (h: Hours) => Promise<string> }) {
  const [hours, setHours] = useState(initial);
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const setDay = (i: number, patch: object) => { setNote(""); setHours({ ...hours, week: hours.week.map((d, n) => (n === i ? { ...d, ...patch } : d)) }); };
  const setOff = (off: string[]) => { setNote(""); setHours({ ...hours, off }); };
  return (
    <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); setNote((await save(hours)) || "Saved. The booking page now follows these hours."); setBusy(false); }}>
      {hours.week.map((d, i) => (
        <div className="hours-row" key={DAY_NAMES[i]}>
          <label className="owner-check"><input type="checkbox" checked={d.on} onChange={(e) => setDay(i, { on: e.target.checked })} />{DAY_NAMES[i]}</label>
          {d.on ? <>
            <input type="time" className="input-field" aria-label={`${DAY_NAMES[i]} start`} required value={d.start} onChange={(e) => setDay(i, { start: e.target.value })} />
            <input type="time" className="input-field" aria-label={`${DAY_NAMES[i]} finish`} required value={d.end} onChange={(e) => setDay(i, { end: e.target.value })} />
          </> : <span className="time-sub">Not working</span>}
        </div>
      ))}
      <h3>Days off and holidays</h3>
      <div className="owner-actions">
        <input type="date" className="input-field date-field" aria-label="Day off" value={date} onChange={(e) => setDate(e.target.value)} />
        <button type="button" className="btn" disabled={!date} onClick={() => { setOff([...new Set([...hours.off, date])].sort()); setDate(""); }}>Add day off</button>
      </div>
      <div className="owner-actions">{hours.off.map((d) => <button type="button" className="btn" key={d} onClick={() => setOff(hours.off.filter((x) => x !== d))}>{day(d)} (remove)</button>)}</div>
      {note && <p className="notice" role="status">{note}</p>}
      <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save availability"}</button>
    </form>
  );
}
