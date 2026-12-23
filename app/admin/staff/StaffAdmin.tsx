"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { blankHours, pounds, total, type Entry, type Hours, type Settings } from "@/lib/staff-types";
import { EntryList, HoursForm, post, Totals } from "../../components/money";

type Person = { id: string; name: string; hasPassword: boolean };
const WORDS = ["amber", "cedar", "coral", "falcon", "harbour", "indigo", "maple", "meadow", "orchid", "river", "saffron", "summit", "tiger", "velvet", "willow", "zebra"];
const suggest = () => { const [a, b, n] = crypto.getRandomValues(new Uint32Array(3)); return `${WORDS[a % 16]}-${WORDS[b % 16]}-${1000 + (n % 9000)}`; };

export default function StaffAdmin({ team, settings, entries, hours, today }: { team: Person[]; settings: Settings; entries: Entry[]; hours: Record<string, Hours>; today: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState("");
  const [tax, setTax] = useState(String(settings.taxPercent));
  const [shop, setShop] = useState(String(settings.shopPercent));
  const [busy, setBusy] = useState(false);

  const send = async (body: object, done: string) => {
    setBusy(true);
    const problem = await post("/api/admin/staff", body);
    setBusy(false);
    setMessage(problem || done);
    if (!problem) router.refresh();
    return !problem;
  };

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Staff and earnings</h1><p>Set each person&rsquo;s password and hours, and see who earned what.</p></div>
        <div className="dash-actions"><a className="btn" href="/admin">Bookings</a><a className="btn" href="/admin/team">Edit team</a></div>
      </div>
      {message && <p className="notice toast" role="status">{message}</p>}

      <section className="booking-group">
        <h2>Earnings</h2>
        <Totals entries={entries} today={today}>{(shown) => <>
          <div className="table-responsive">
            <table className="dash-table money-table">
              <thead><tr><th>Worker</th><th>Customers paid</th><th>Shop share</th><th>Tax</th><th>Take-home</th></tr></thead>
              <tbody>{[...new Map([...team.map((p) => [p.id, p.name] as const), ...shown.map((e) => [e.staffId, e.staffName] as const)])].map(([id, name]) => {
                const t = total(shown.filter((e) => e.staffId === id));
                return <tr key={id}><td>{name}</td><td>{pounds(t.amountPence)}</td><td>{pounds(t.shopPence)}</td><td>{pounds(t.taxPence)}</td><td>{pounds(t.workerPence)}</td></tr>;
              })}</tbody>
            </table>
          </div>
          <h3>Every payment</h3>
          <EntryList entries={shown} action={(e) => <button type="button" className="btn" disabled={busy} onClick={() => window.confirm(`Remove this ${pounds(e.amountPence)} payment for ${e.staffName}?`) && send({ action: "remove", id: e.id }, "Payment removed.")}>Remove</button>} />
        </>}</Totals>
      </section>

      <section className="booking-group">
        <h2>Split and tax</h2>
        <form className="admin-card walkin-form" onSubmit={(e) => { e.preventDefault(); send({ action: "settings", taxPercent: tax, shopPercent: shop }, "Saved. New payments use these figures."); }}>
          <label className="form-group"><span className="label">Tax (% of the worker&rsquo;s share)</span><input type="number" min="0" max="100" step="0.01" required className="input-field" value={tax} onChange={(e) => setTax(e.target.value)} /></label>
          <label className="form-group"><span className="label">Shop share (% of each payment)</span><input type="number" min="0" max="100" step="0.01" required className="input-field" value={shop} onChange={(e) => setShop(e.target.value)} /></label>
          <button className="btn btn-primary" disabled={busy}>Save</button>
          <p className="hint">The worker gets {100 - (Number(shop) || 0)}%, and tax comes out of that part only. Ask your accountant for the right tax figure. Changes apply to new payments only.</p>
        </form>
      </section>

      <section className="booking-group">
        <h2>Passwords and hours</h2>
        <p>Team members sign in at <a href="/staff">ogbe-barbers.vercel.app/staff</a>. Give each person their own password privately. It is not shown again after you save it.</p>
        <ul className="owner-list">
          {team.map((p) => (
            <li key={p.id} className="admin-card">
              <div><h3>{p.name}</h3><p>{p.hasPassword ? "Has a password" : "No password yet"} · {hours[p.id] ? "Hours set" : "Hours not set"}</p></div>
              <form className="owner-actions" onSubmit={async (e) => { e.preventDefault(); if (await send({ action: "password", id: p.id, password: drafts[p.id] }, `Password saved for ${p.name}: ${drafts[p.id]}`)) setDrafts({ ...drafts, [p.id]: "" }); }}>
                <input className="input-field date-field" aria-label={`New password for ${p.name}`} placeholder="New password" autoComplete="off" minLength={8} required value={drafts[p.id] ?? ""} onChange={(e) => setDrafts({ ...drafts, [p.id]: e.target.value })} />
                <button type="button" className="btn" onClick={() => setDrafts({ ...drafts, [p.id]: suggest() })}>Suggest one</button>
                <button className="btn btn-primary" disabled={busy}>Save password</button>
                {p.hasPassword && <button type="button" className="btn" disabled={busy} onClick={() => window.confirm(`Stop ${p.name} signing in?`) && send({ action: "password", id: p.id, password: "" }, `${p.name} can no longer sign in.`)}>Remove access</button>}
                <button type="button" className="btn" aria-expanded={editing === p.id} onClick={() => setEditing(editing === p.id ? "" : p.id)}>{editing === p.id ? "Close hours" : "Set hours"}</button>
              </form>
              {editing === p.id && <div className="full-row"><HoursForm initial={hours[p.id] ?? blankHours()} save={async (h) => { const problem = await post("/api/admin/staff", { action: "hours", id: p.id, hours: h }); if (!problem) router.refresh(); return problem; }} /></div>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
