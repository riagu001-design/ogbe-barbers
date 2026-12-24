"use client";

import { useState } from "react";
import type { GiftCard } from "@/lib/giftcard-types";

type Found = Pick<GiftCard, "code" | "amountPence" | "balancePence" | "uses" | "test">;
const money = (p: number) => `£${(p / 100).toFixed(2)}`;
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function BalanceCheck() {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [card, setCard] = useState<Found | null>(null);

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setCard(null);
    const res = await fetch("/api/gift-cards/balance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy(false);
    if (res?.ok && data) setCard(data);
    else setError(data?.error ?? "Could not check the balance. Please try again.");
  };

  return (
    <section id="balance" className="balance-check">
      <h2>Check your balance</h2>
      <p className="hint">Type the code from your gift card.</p>
      <form onSubmit={check}>
        <input className="input-field" aria-label="Gift card code" placeholder="OGBE-XXXX-XXXX" required autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={40} value={code} onChange={(e) => setCode(e.target.value)} />
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Checking…" : "Check balance"}</button>
      </form>
      <div aria-live="polite">
        {error && <p className="notice">{error}</p>}
        {card && (
          <div className="balance-result">
            <p className="hint">{card.code}</p>
            <p className="balance-left">{money(card.balancePence)} left</p>
            <p>Card value {money(card.amountPence)}</p>
            {card.uses.map((u, i) => <p key={i} className="hint">{money(u.pence)} used on {day(u.date)}</p>)}
            {card.test && <p className="notice">Test card: it cannot be spent.</p>}
          </div>
        )}
      </div>
    </section>
  );
}
