import { allServices } from "@/lib/services";

export type Chair = { id: string; name: string; photo?: string };
export const Face = ({ who }: { who: { name: string; photo?: string } }) => (who.photo ? <img className="q-face" src={who.photo} alt="" /> : <span className="q-face" aria-hidden="true">{who.name.charAt(0)}</span>);

export const emptyJoin = { name: "", phone: "", service: "", barber: "any", website: "" };

export default function QueueFields({ form, set, team, phoneRequired }: { form: typeof emptyJoin; set: (f: typeof emptyJoin) => void; team: Chair[]; phoneRequired?: boolean }) {
  const bind = (k: keyof typeof emptyJoin) => ({ className: "input-field", value: form[k], onChange: (e: { target: { value: string } }) => set({ ...form, [k]: e.target.value }) });
  return (
    <>
      <label className="form-group"><span className="label">Name</span><input {...bind("name")} required autoComplete="name" maxLength={40} /></label>
      <label className="form-group"><span className="label">Telephone{phoneRequired ? "" : " (optional)"}</span><input {...bind("phone")} type="tel" required={phoneRequired} autoComplete="tel" /></label>
      <label className="form-group"><span className="label">Service</span>
        <select {...bind("service")} required><option value="">Choose a service</option>{allServices.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.priceDisplay})</option>)}</select>
      </label>
      <fieldset className="q-pick">
        <legend className="label">Barber or stylist</legend>
        {[{ id: "any", name: "First available" } as Chair, ...team].map((m) => (
          <label key={m.id}>
            <input type="radio" name="barber" value={m.id} checked={form.barber === m.id} onChange={() => set({ ...form, barber: m.id })} />
            {m.id === "any" ? <span className="q-face" aria-hidden="true"><img src="/home/img/emblem.webp" alt="" /></span> : <Face who={m} />}
            <span>{m.name}</span>
          </label>
        ))}
      </fieldset>
    </>
  );
}
