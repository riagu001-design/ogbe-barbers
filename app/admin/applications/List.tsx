"use client";

import { useState } from "react";
import type { Application } from "@/lib/jobs";

export default function List({ initial }: { initial: Application[] }) {
  const [list, setList] = useState(initial);
  const [error, setError] = useState("");

  async function remove(a: Application) {
    if (!confirm(`Delete the application from ${a.name}? This cannot be undone.`)) return;
    setError("");
    const res = await fetch(`/api/admin/applications?id=${a.id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) return setError("Could not delete. Please try again.");
    setList((l) => l.filter((x) => x.id !== a.id));
  }

  return (
    <div className="dash-container applications">
      <div className="section-header"><h1>Job applications</h1></div>
      <p><a className="btn btn-outline" href="/admin">Back to bookings</a></p>
      {error && <p role="alert" className="apply-error">{error}</p>}
      {!list.length && <p>No applications yet.</p>}
      {list.map((a) => (
        <article key={a.id} className="job-card">
          <span className="badge">{new Date(a.created).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" })}</span>
          <h3>{a.name}</h3>
          <strong>{a.job}</strong>
          <p><a href={`tel:${a.phone.replace(/[^0-9+]/g, "")}`}>{a.phone}</a><br /><a href={`mailto:${a.email}`}>{a.email}</a></p>
          {a.social && <p>Social media: {a.social}</p>}
          <p>{a.about}</p>
          <div className="q-acts">
            {a.cv && <a className="btn" href={`/api/admin/applications?cv=${a.id}`}>Download CV</a>}
            <button type="button" className="btn btn-outline" onClick={() => remove(a)}>Delete</button>
          </div>
        </article>
      ))}
    </div>
  );
}
