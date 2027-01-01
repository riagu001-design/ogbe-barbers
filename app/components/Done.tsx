"use client";
import { useState } from "react";

export default function Done({ suggested, busy, onDone }: { suggested: number; busy: boolean; onDone: (amount: string, method: string) => void }) {
  const [amount, setAmount] = useState(String(suggested / 100));
  const [method, setMethod] = useState("");
  return (
    <form className="done-form" onSubmit={(e) => { e.preventDefault(); onDone(amount, method); }}>
      <label>Amount paid (£)
        <input type="number" min="0.01" max="1000" step="0.01" required inputMode="decimal" className="input-field" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <label>Paid by
        <select required className="input-field" value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="">Cash or card?</option><option value="cash">Cash</option><option value="card">Card</option>
        </select>
      </label>
      <button className="btn btn-primary" disabled={busy}>Mark as done</button>
    </form>
  );
}
