"use client";
import { useState } from "react";

export default function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }).catch(() => null);
    if (res?.ok) return window.location.reload();
    const data = await res?.json().catch(() => null);
    setBusy(false);
    setError(data?.error ?? "Could not sign in. Please try again.");
  };

  return (
    <div className="dash-container">
      <div className="dash-header"><div><h1>Owner sign in</h1><p>Enter the owner password to manage your team.</p></div></div>
      <form className="admin-card owner-login" onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="pw">Password</label>
          <input id="pw" type="password" autoComplete="current-password" required className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="notice" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
