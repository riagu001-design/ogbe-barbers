"use client";
import { useEffect, useState } from "react";
import type { Member } from "@/lib/team-types";

const blank: Member = { id: "", name: "", nickname: "", label: "BARBER", role: "Barber", specialities: "", bio: "", days: "", hours: "", photo: "", visible: true };

const fields: [keyof Member, string, string][] = [
  ["name", "Name", "As you want it shown"],
  ["nickname", "Nickname (optional)", "Fade Specialist"],
  ["role", "Job title", "Barber, loctician, hairdresser…"],
  ["label", "Small heading under the photo", "BARBER or STYLIST"],
  ["specialities", "Specialities (separate with commas)", "Skin fade, beard trim"],
  ["days", "Days they work", "Monday to Saturday"],
  ["hours", "Hours", "9am to 6pm"]
];

// Shrinks phone photos before upload.
async function shrink(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();
  const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no()), "image/jpeg", 0.85));
}

export default function TeamEditor({ initial, ready }: { initial: Member[]; ready: boolean }) {
  const [team, setTeam] = useState(initial);
  const [form, setForm] = useState<Member | null>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => { if (form) document.getElementById("member-form")?.scrollIntoView(); }, [form?.id, Boolean(form)]);

  const open = (m: Member) => { setForm({ ...m }); setPhoto(null); setPreview(m.photo); setMessage(""); };

  const pick = async (file?: File) => {
    if (!file) return;
    try {
      const b = await shrink(file);
      setPhoto(b);
      setPreview(URL.createObjectURL(b));
      setMessage("");
    } catch {
      setMessage("That photo could not be opened. Try a JPG or PNG.");
    }
  };

  const send = async (url: string, init: RequestInit, done: string) => {
    setBusy(true);
    setMessage("");
    const res = await fetch(url, init).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok || !data?.team) return setMessage(data?.error ?? "Could not save. Please try again.");
    setTeam(data.team);
    setForm(null);
    setMessage(done);
  };

  const save = (m: Member, file: Blob | null, done: string) => {
    const body = new FormData();
    Object.entries(m).forEach(([k, v]) => k !== "photo" && body.append(k, String(v)));
    if (file) body.append("photo", file, "photo.jpg");
    return send("/api/admin/team", { method: "POST", body }, done);
  };

  const signOut = async () => { await fetch("/api/admin/session", { method: "DELETE" }); window.location.reload(); };

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Your team</h1><p>Changes show on the Team and Booking pages as soon as you save.</p></div>
        <div className="dash-actions">
          <a className="btn" href="/admin">Bookings</a>
          <a className="btn" href="/admin/video">Home page video</a>
          <a className="btn" href="/team">View team page</a>
          <button type="button" className="btn" onClick={signOut}>Sign out</button>
        </div>
      </div>

      {!ready && <p className="notice">Saving is not switched on yet: photo storage still needs to be connected.</p>}
      {message && <p className="notice" role="status">{message}</p>}

      {form ? (
        <form id="member-form" className="admin-card" onSubmit={(e) => { e.preventDefault(); save(form, photo, `${form.name} saved.`); }}>
          <h2>{form.id ? `Edit ${form.name}` : "New barber or stylist"}</h2>
          <div className="owner-photo">
            {preview ? <img src={preview} alt="Chosen photo" /> : <span aria-hidden="true">?</span>}
            <label className="form-group">
              <span className="label">{preview ? "Change photo" : "Add photo"}</span>
              <input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
          </div>
          <div className="contact-form-grid">
            {fields.map(([key, label, hint]) => (
              <label className="form-group" key={key}>
                <span className="label">{label}</span>
                <input className="input-field" required={key === "name"} placeholder={hint} value={String(form[key])} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </label>
            ))}
            <label className="form-group span-2">
              <span className="label">About them</span>
              <textarea className="input-field" rows={4} maxLength={600} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </label>
          </div>
          <label className="owner-check">
            <input type="checkbox" checked={form.visible} onChange={(e) => setForm({ ...form, visible: e.target.checked })} />
            Show on the website
          </label>
          <div className="owner-actions">
            <button className="btn btn-primary" disabled={busy || !ready}>{busy ? "Saving…" : "Save"}</button>
            <button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <button type="button" className="btn btn-primary" onClick={() => open(blank)}>Add a barber or stylist</button>
          <ul className="owner-list">
            {team.map((m) => (
              <li key={m.id} className="admin-card">
                <div className="owner-photo">
                  {m.photo ? <img src={m.photo} alt="" /> : <span aria-hidden="true">{m.name.charAt(0)}</span>}
                  <div><h3>{m.name}</h3><p>{m.role} · {m.visible ? "On the website" : "Hidden"}</p></div>
                </div>
                <div className="owner-actions">
                  <button type="button" className="btn" onClick={() => open(m)}>Edit</button>
                  <button type="button" className="btn" disabled={busy || !ready} onClick={() => save({ ...m, visible: !m.visible }, null, `${m.name} is now ${m.visible ? "hidden" : "on the website"}.`)}>{m.visible ? "Hide" : "Show"}</button>
                  <button type="button" className="btn" disabled={busy || !ready} onClick={() => window.confirm(`Remove ${m.name} for good?`) && send(`/api/admin/team?id=${encodeURIComponent(m.id)}`, { method: "DELETE" }, `${m.name} removed.`)}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
          {!team.length && <p>No one added yet.</p>}
        </>
      )}
    </div>
  );
}
