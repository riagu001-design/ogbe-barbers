"use client";
import { useState } from "react";

export default function Done({ suggested, busy, onDone }: { suggested: number; busy: boolean; onDone: (amount: string) => void }) {
  const [amount, setAmount] = useState(String(suggested / 100));
  return (
    <form className="done-form" onSubmit={(e) => { e.preventDefault(); onDone(amount); }}>
      <label>Amount paid (£)
        <input type="number" min="0.01" max="1000" step="0.01" required inputMode="decimal" className="input-field" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <button className="btn btn-primary" disabled={busy}>Mark as done</button>
    </form>
  );
}
