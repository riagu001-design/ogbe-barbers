"use client";
import { useState } from "react";
import { barberingServices, salonServices } from "@/lib/menu";
import { shrink } from "../../components/shrink";

export default function ServicePhotos({ initial }: { initial: Record<string, string> }) {
  const [photos, setPhotos] = useState(initial);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const save = async (name: string, file?: File) => {
    setBusy(name);
    setMessage("");
    const body = new FormData();
    body.append("name", name);
    try {
      if (file) body.append("photo", await shrink(file), "photo.jpg");
    } catch {
      setBusy("");
      return setMessage("That photo could not be opened. Try a JPG or PNG.");
    }
    const res = await fetch("/api/admin/service-photos", { method: "POST", body }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy("");
    if (!res?.ok) return setMessage(data?.error ?? "Could not save. Please try again.");
    setPhotos((p) => ({ ...p, [name]: data.url }));
    setMessage(file ? `Photo saved for ${name}.` : `Photo removed from ${name}.`);
  };

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Service photos</h1><p>Add a photo of your own work to any service. It shows on the Services page straight away.</p></div>
        <div className="dash-actions"><a className="btn" href="/admin">Bookings</a><a className="btn" href="/services">View page</a></div>
      </div>
      {message && <p className="notice toast" role="status">{message}</p>}
      {([["Barbering & Grooming", barberingServices], ["Braids, Weaving & Salon", salonServices]] as const).map(([title, list]) => (
        <section className="booking-group" key={title}>
          <h2>{title}</h2>
          <ul className="owner-list">
            {list.map((s) => (
              <li className="admin-card" key={s.name}>
                <div className="owner-photo">
                  {photos[s.name] ? <img src={photos[s.name]} alt="" /> : <span aria-hidden="true">+</span>}
                  <div><h3>{s.name}</h3><p>{s.price}</p></div>
                </div>
                <div className="owner-actions">
                  <label className="btn photo-btn">{busy === s.name ? "Saving…" : photos[s.name] ? "Change photo" : "Add photo"}<input type="file" accept="image/*" aria-label={`Photo for ${s.name}`} disabled={Boolean(busy)} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) save(s.name, f); }} /></label>
                  {photos[s.name] && <button type="button" className="btn" disabled={Boolean(busy)} onClick={() => window.confirm(`Remove the photo for ${s.name}?`) && save(s.name)}>Remove</button>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
