"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { GiftCard } from "@/lib/giftcard-types";
import { pounds } from "@/lib/staff-types";
import { day, post } from "../../components/money";

export default function GiftCards({ cards, status, canEmail }: { cards: GiftCard[]; status: string; canEmail: boolean }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const found = cards.filter((c) => plain(`${c.code} ${c.to} ${c.from} ${c.toEmail}`).includes(plain(search)));

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Gift cards</h1><p>{status}</p></div>
        <div className="dash-actions"><a className="btn" href="/admin">Back to bookings</a></div>
      </div>
      {message && <p className="notice toast" role="status">{message}</p>}
      <p className="hint">For a haircut or styling, choose &ldquo;Gift card&rdquo; when you mark the job as done and scan the card. The balance updates and the job is recorded. Use the box on a card below only for something that is not a job.</p>
      <input className="input-field" type="search" aria-label="Search gift cards" placeholder="Type the code or a name" value={search} onChange={(e) => setSearch(e.target.value)} />
      {!found.length && <p>{cards.length ? "No card matches that." : "No gift cards sold online yet."}</p>}
      <ul className="owner-list">
        {found.slice(0, 100).map((c) => (
          <li className="admin-card" key={c.code}>
            <div>
              <h3>{c.code}</h3>
              <p><strong>{pounds(c.balancePence)} left</strong> of {pounds(c.amountPence)} · bought {day(c.created)}</p>
              <p>For {c.to} ({c.toEmail}), from {c.from}</p>
              <p className="time-sub">{c.emailed ? "Emailed" : "Not emailed yet"}</p>
              {canEmail && <button type="button" className="btn" disabled={busy} onClick={async () => {
                if (!window.confirm(`Email this card to ${c.toEmail}?`)) return;
                setBusy(true);
                const problem = await post("/api/admin/gift-cards", { action: "email", code: c.code });
                setBusy(false);
                setMessage(problem || "Email sent.");
                if (!problem) router.refresh();
              }}>{c.emailed ? "Email again" : "Email card"}</button>}
              {c.uses.map((u, i) => <p key={i} className="time-sub">Used {pounds(u.pence)} on {day(u.date)}</p>)}
            </div>
            {c.balancePence > 0 && (
              <form className="owner-actions" onSubmit={async (e) => {
                e.preventDefault();
                const amount = amounts[c.code];
                if (!window.confirm(`Take £${amount} off ${c.code}?`)) return;
                setBusy(true);
                const problem = await post("/api/admin/gift-cards", { code: c.code, amount });
                setBusy(false);
                setMessage(problem || "Card updated.");
                if (!problem) { setAmounts({ ...amounts, [c.code]: "" }); router.refresh(); }
              }}>
                <input className="input-field date-field" type="number" min="0.01" step="0.01" required aria-label={`Amount used on ${c.code}`} placeholder="Amount used (£)" value={amounts[c.code] ?? ""} onChange={(e) => setAmounts({ ...amounts, [c.code]: e.target.value })} />
                <button className="btn btn-primary" disabled={busy}>Use</button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
