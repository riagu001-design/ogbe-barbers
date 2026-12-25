"use client";
import { useState } from "react";
import type { Photo } from "@/lib/gallery-types";
import { shrink } from "../../components/shrink";

export default function GalleryEditor({ initial }: { initial: Photo[] }) {
  const [list, setList] = useState(initial);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const call = async (url: string, init: RequestInit) => {
    const res = await fetch(url, init).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (!res?.ok) throw new Error(data?.error ?? "Could not save. Please try again.");
    setList(data.list);
  };

  const run = async (label: string, done: string, work: () => Promise<void>) => {
    setBusy(label);
    setMessage("");
    try {
      await work();
      setMessage(done);
    } catch (e) {
      setMessage((e as Error).message);
    }
    setBusy("");
  };

  // One photo per upload keeps each one small enough to send.
  const add = (files: File[]) => run("Adding…", files.length > 1 ? `${files.length} photos added.` : "Photo added.", async () => {
    for (const [i, file] of files.entries()) {
      setBusy(`Adding ${i + 1} of ${files.length}…`);
      const body = new FormData();
      try {
        body.append("photo", await shrink(file, 1600), "photo.jpg");
      } catch {
        throw new Error(`${file.name} could not be opened. Try a JPG or PNG.`);
      }
      await call("/api/admin/gallery", { method: "POST", body });
    }
  });

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Gallery photos</h1><p>New photos show on the Gallery page and the home page straight away. Only upload pictures of people who have agreed.</p></div>
        <div className="dash-actions"><a className="btn" href="/admin">Bookings</a><a className="btn" href="/gallery">View page</a></div>
      </div>
      <label className="btn btn-primary photo-btn">{busy || "Add photos"}<input type="file" accept="image/*" multiple aria-label="Add photos to the gallery" disabled={Boolean(busy)} onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ""; if (f.length) add(f); }} /></label>
      {message && <p className="notice toast" role="status">{message}</p>}
      {!list.length && <p>The gallery is empty.</p>}
      <ul className="owner-list">
        {list.map((p) => (
          <li className="admin-card" key={p.src}>
            <img className="gallery-thumb" src={p.src} alt={p.title || "Gallery photo"} />
            <form className="gallery-caption" onSubmit={(e) => {
              e.preventDefault();
              const title = new FormData(e.currentTarget).get("title");
              run("Saving…", "Caption saved.", () => call("/api/admin/gallery", { method: "PATCH", body: JSON.stringify({ src: p.src, title }) }));
            }}>
              <label>Caption (optional)<input className="input-field" name="title" defaultValue={p.title} maxLength={80} /></label>
              <div className="owner-actions">
                <button className="btn" disabled={Boolean(busy)}>Save caption</button>
                <button type="button" className="btn" disabled={Boolean(busy)} onClick={() => window.confirm("Remove this photo from the gallery?") && run("Removing…", "Photo removed.", () => call(`/api/admin/gallery?src=${encodeURIComponent(p.src)}`, { method: "DELETE" }))}>Remove</button>
              </div>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
