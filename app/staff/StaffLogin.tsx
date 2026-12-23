"use client";
import { useState } from "react";
import { post } from "../components/money";

export default function StaffLogin({ people }: { people: { id: string; name: string }[] }) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="dash-container">
      <div className="dash-header"><div><h1>Team sign in</h1><p>See your bookings and earnings and set your availability.</p></div></div>
      {!people.length ? <p className="notice">No team passwords have been set yet. Ask the owner.</p> : (
        <form className="admin-card owner-login" onSubmit={async (e) => {
          e.preventDefault(); setBusy(true); setError("");
          const problem = await post("/api/staff/session", { id, password });
          if (!problem) return window.location.reload();
          setError(problem); setBusy(false);
        }}>
          <label className="form-group"><span className="label">Your name</span>
            <select className="input-field" required value={id} onChange={(e) => setId(e.target.value)}>
              <option value="">Choose your name</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="form-group"><span className="label">Password</span>
            <input type="password" autoComplete="current-password" required className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="notice" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      )}
    </div>
  );
}
