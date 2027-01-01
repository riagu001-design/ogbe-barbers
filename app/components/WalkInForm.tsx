"use client";
import { useState } from "react";
import { allServices } from "@/lib/services";
import PayFields, { noPay } from "./PayFields";

const empty = { staff: "", customer: "", service: "", amount: "", ...noPay };

// A job that is already finished and paid for. With a team list, the owner picks who did it.
export default function WalkInForm({ team, busy, save }: { team?: { id: string; name: string }[]; busy: boolean; save: (job: Record<string, string>) => Promise<boolean> }) {
  const [form, setForm] = useState(empty);
  const bind = (k: keyof typeof empty) => ({ className: "input-field", value: form[k], onChange: (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value }) });
  return (
    <form className="admin-card walkin-form" onSubmit={async (e) => { e.preventDefault(); const { staff, ...job } = form; if (await save({ ...job, id: staff })) setForm(empty); }}>
      {team && <label className="form-group"><span className="label">Team member</span>
        <select {...bind("staff")} required><option value="">Who did the job?</option>{team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
      </label>}
      <label className="form-group"><span className="label">Customer name (optional)</span><input {...bind("customer")} maxLength={40} autoComplete="off" /></label>
      <label className="form-group"><span className="label">Service</span>
        <select {...bind("service")} required onChange={(e) => { const s = allServices.find((x) => x.id === e.target.value); setForm({ ...form, service: e.target.value, amount: s ? String(s.basePricePence / 100) : "" }); }}>
          <option value="">Choose a service</option>
          {allServices.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.priceDisplay})</option>)}
        </select>
      </label>
      <label className="form-group"><span className="label">Amount paid (£)</span><input {...bind("amount")} type="number" min="0.01" max="1000" step="0.01" required inputMode="decimal" /></label>
      <PayFields className="form-group" value={form} set={(pay) => setForm({ ...form, ...pay })} />
      <button className="btn btn-primary" disabled={busy}>Record job</button>
    </form>
  );
}
