"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { balance, PERIODS, type Package, type PublicCustomer } from "@/lib/package-types";
import { pounds } from "@/lib/staff-types";
import { day, post } from "../../components/money";

type Draft = { id: string; kind: Package["kind"]; name: string; details: string; visible: boolean; price: string; period: Package["period"]; points: string };
const blank = (kind: Package["kind"]): Draft => ({ id: "", kind, name: "", details: "", visible: true, price: "", period: "month", points: "" });

export default function Members({ customers, packages, today }: { customers: PublicCustomer[]; packages: Package[]; today: string }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState("");
  const [points, setPoints] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (body: object, done: string) => {
    setBusy(true);
    const problem = await post("/api/admin/members", body);
    setBusy(false);
    setMessage(problem || done);
    if (!problem) router.refresh();
    return !problem;
  };

  const q = search.trim().toLowerCase();
  const found = customers.filter((c) => !q || `${c.name} ${c.email} ${c.phone} ${c.number}`.toLowerCase().includes(q))
    .sort((a, b) => Number(b.membership?.status === "requested") - Number(a.membership?.status === "requested") || a.name.localeCompare(b.name));
  const rewards = packages.filter((p) => p.kind === "reward");

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Members and rewards</h1><p>Set up your packages and look after customer accounts.</p></div>
        <div className="dash-actions"><a className="btn" href="/admin">Bookings</a><a className="btn" href="/rewards">View page</a></div>
      </div>
      {message && <p className="notice toast" role="status">{message}</p>}

      <section className="booking-group">
        <h2>Your packages</h2>
        <div className="owner-actions">
          <button type="button" className="btn btn-primary" onClick={() => setDraft(blank("membership"))}>Add a membership</button>
          <button type="button" className="btn btn-primary" onClick={() => setDraft(blank("reward"))}>Add a reward</button>
        </div>
        {draft && (
          <form className="admin-card walkin-form" onSubmit={async (e) => {
            e.preventDefault();
            if (await send({ action: "savePackage", package: { ...draft, pricePence: Number(draft.price) * 100, points: Number(draft.points) } }, `${draft.name} saved.`)) setDraft(null);
          }}>
            <h3 className="span-2">{draft.id ? "Edit" : "New"} {draft.kind}</h3>
            <label className="form-group"><span className="label">Name</span><input className="input-field" required maxLength={60} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
            {draft.kind === "membership" ? <>
              <label className="form-group"><span className="label">Price (£)</span><input type="number" min="0.01" step="0.01" required className="input-field" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} /></label>
              <label className="form-group"><span className="label">How often</span><select className="input-field" value={draft.period} onChange={(e) => setDraft({ ...draft, period: e.target.value as Package["period"] })}><option value="month">Monthly</option><option value="year">Yearly</option><option value="once">One-off</option></select></label>
            </> : <label className="form-group"><span className="label">Points needed (1 point = £1 spent)</span><input type="number" min="1" step="1" required className="input-field" value={draft.points} onChange={(e) => setDraft({ ...draft, points: e.target.value })} /></label>}
            <label className="form-group span-2"><span className="label">What they get (one line each)</span><textarea className="input-field" rows={4} maxLength={600} required value={draft.details} onChange={(e) => setDraft({ ...draft, details: e.target.value })} /></label>
            <label className="owner-check"><input type="checkbox" checked={draft.visible} onChange={(e) => setDraft({ ...draft, visible: e.target.checked })} />Show on the website</label>
            <button className="btn btn-primary" disabled={busy}>Save</button>
            <button type="button" className="btn" onClick={() => setDraft(null)}>Cancel</button>
          </form>
        )}
        <ul className="owner-list">
          {packages.map((p) => (
            <li className="admin-card" key={p.id}>
              <div><h3>{p.name}</h3><p>{p.kind === "membership" ? `Membership · ${pounds(p.pricePence)} ${PERIODS[p.period]}` : `Reward · ${p.points} points`}{p.visible ? "" : " · hidden"}</p></div>
              <div className="owner-actions">
                <button type="button" className="btn" onClick={() => setDraft({ ...p, price: String(p.pricePence / 100), points: String(p.points) })}>Edit</button>
                <button type="button" className="btn" disabled={busy} onClick={() => window.confirm(`Remove ${p.name}?`) && send({ action: "deletePackage", id: p.id }, "Removed.")}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
        {!packages.length && <p>No packages yet. Customers see &ldquo;coming soon&rdquo; until you add one.</p>}
      </section>

      <section className="booking-group">
        <h2>Customers ({customers.length})</h2>
        <input className="input-field" type="search" aria-label="Search customers" placeholder="Search name, card number, email or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
        <ul className="owner-list">
          {found.slice(0, 50).map((c) => {
            const m = c.membership;
            return (
              <li className="admin-card" key={c.id}>
                <div className="owner-photo">
                  {c.photo ? <img src={c.photo} alt={`Photo of ${c.name}`} /> : <span aria-hidden="true">{c.name.charAt(0)}</span>}
                  <div>
                  <h3>{c.name}</h3>
                  <p><strong>{c.number}</strong></p>
                  <p>{c.phone} · {c.email}</p>
                  <p>{balance(c)} points{m ? ` · ${m.name}: ${m.status === "requested" ? "asked to join" : m.until && m.until < today ? "ended" : m.until ? `active until ${day(m.until)}` : "active"}` : ""}</p>
                  </div>
                </div>
                <div className="owner-actions">
                  {m && (m.status === "requested" || (m.until && m.until < today)) && <button type="button" className="btn btn-primary" disabled={busy} onClick={() => window.confirm(`Has ${c.name} paid?`) && send({ action: "activate", id: c.id }, "Membership started.")}>Paid: start membership</button>}
                  {m && <button type="button" className="btn" disabled={busy} onClick={() => window.confirm(`End ${c.name}'s membership?`) && send({ action: "end", id: c.id }, "Membership ended.")}>End membership</button>}
                  <button type="button" className="btn" aria-expanded={open === c.id} onClick={() => { setOpen(open === c.id ? "" : c.id); setPoints(""); setPassword(""); }}>{open === c.id ? "Close" : "Manage"}</button>
                </div>
                {open === c.id && (
                  <div className="full-row">
                    <div className="owner-actions">{rewards.filter((r) => balance(c) >= r.points).map((r) => <button type="button" className="btn btn-primary" key={r.id} disabled={busy} onClick={() => window.confirm(`Give ${c.name} "${r.name}" for ${r.points} points?`) && send({ action: "redeem", id: c.id, packageId: r.id }, "Reward claimed.")}>Claim {r.name}</button>)}</div>
                    <form className="owner-actions" onSubmit={async (e) => { e.preventDefault(); if (await send({ action: "points", id: c.id, points }, "Points updated.")) setPoints(""); }}>
                      <input className="input-field date-field" type="number" step="1" required aria-label="Points to add" placeholder="Points to add (use - to take away)" value={points} onChange={(e) => setPoints(e.target.value)} />
                      <button className="btn" disabled={busy}>Update points</button>
                    </form>
                    <form className="owner-actions" onSubmit={async (e) => { e.preventDefault(); if (await send({ action: "password", id: c.id, password }, `New password for ${c.name}: ${password}`)) setPassword(""); }}>
                      <input className="input-field date-field" minLength={8} required autoComplete="off" aria-label="New password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
                      <button className="btn" disabled={busy}>Reset password</button>
                    </form>
                    <button type="button" className="btn" disabled={busy} onClick={() => window.confirm(`Delete ${c.name}'s account for good?`) && send({ action: "remove", id: c.id }, "Account deleted.")}>Delete account</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
