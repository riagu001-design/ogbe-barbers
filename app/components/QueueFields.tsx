import { allServices } from "@/lib/services";

export const emptyJoin = { name: "", phone: "", service: "", barber: "any", website: "" };

export default function QueueFields({ form, set, team, phoneRequired }: { form: typeof emptyJoin; set: (f: typeof emptyJoin) => void; team: { id: string; name: string }[]; phoneRequired?: boolean }) {
  const bind = (k: keyof typeof emptyJoin) => ({ className: "input-field", value: form[k], onChange: (e: { target: { value: string } }) => set({ ...form, [k]: e.target.value }) });
  return (
    <>
      <label className="form-group"><span className="label">Name</span><input {...bind("name")} required autoComplete="name" maxLength={40} /></label>
      <label className="form-group"><span className="label">Telephone{phoneRequired ? "" : " (optional)"}</span><input {...bind("phone")} type="tel" required={phoneRequired} autoComplete="tel" /></label>
      <label className="form-group"><span className="label">Service</span>
        <select {...bind("service")} required><option value="">Choose a service</option>{allServices.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.priceDisplay})</option>)}</select>
      </label>
      <label className="form-group"><span className="label">Barber or stylist</span>
        <select {...bind("barber")}><option value="any">First available</option>{team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
      </label>
    </>
  );
}
