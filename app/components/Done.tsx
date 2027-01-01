"use client";
import { useState } from "react";
import PayFields, { noPay, type PayValue } from "./PayFields";

export default function Done({ suggested, busy, onDone }: { suggested: number; busy: boolean; onDone: (amount: string, pay: PayValue) => void }) {
  const [amount, setAmount] = useState(String(suggested / 100));
  const [pay, setPay] = useState(noPay);
  return (
    <form className="done-form" onSubmit={(e) => { e.preventDefault(); onDone(amount, pay); }}>
      <label>Amount paid (£)
        <input type="number" min="0.01" max="1000" step="0.01" required inputMode="decimal" className="input-field" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <PayFields value={pay} set={setPay} />
      <button className="btn btn-primary" disabled={busy}>Mark as done</button>
    </form>
  );
}
