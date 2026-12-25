"use client";

import { useEffect, useRef, useState } from "react";
import { CV_LIMIT, JOBS } from "@/lib/jobs";

export default function Apply() {
  const [job, setJob] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => { if (job) panel.current?.scrollIntoView(); }, [job]);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const cv = form.get("cv");
    if (cv instanceof File && cv.size > CV_LIMIT) return setError("Your CV is too big. The limit is 3 MB.");
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/applications", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(data.error || "Could not send. Please try again.");
      setSent(true);
    } catch {
      setError("Could not send. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="jobs-grid">
        {JOBS.map((j) => (
          <div key={j.title} className="job-card">
            <span className="badge">{j.type}</span>
            <h3>{j.title}</h3>
            <p>{j.req}</p>
            <button type="button" className="btn btn-outline" style={{ marginTop: "1rem" }} onClick={() => { setJob(j.title); setSent(false); setError(""); panel.current?.scrollIntoView(); }}>
              Apply Now
            </button>
          </div>
        ))}
      </div>

      {job && (
        <div ref={panel} className="booking-card apply-card" id="apply">
          {sent ? (
            <div role="status">
              <h2>Application sent</h2>
              <p>Thank you. The salon has your details and will contact you if they want to take it further.</p>
            </div>
          ) : (
            <form onSubmit={send}>
              <h2>Apply to join the team</h2>
              <div className="form-group">
                <label htmlFor="a-job">Job</label>
                <select id="a-job" name="job" className="input-field" value={job} onChange={(e) => setJob(e.target.value)}>
                  {JOBS.map((j) => <option key={j.title}>{j.title}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="a-name">Your name</label>
                <input id="a-name" name="name" className="input-field" autoComplete="name" required minLength={2} maxLength={80} />
              </div>
              <div className="form-group">
                <label htmlFor="a-phone">Telephone</label>
                <input id="a-phone" name="phone" type="tel" className="input-field" autoComplete="tel" required maxLength={20} />
              </div>
              <div className="form-group">
                <label htmlFor="a-email">Email</label>
                <input id="a-email" name="email" type="email" className="input-field" autoComplete="email" required maxLength={120} />
              </div>
              <div className="form-group">
                <label htmlFor="a-social">Social media handle (optional)</label>
                <input id="a-social" name="social" className="input-field" placeholder="For example, Instagram @yourname" autoCapitalize="none" autoCorrect="off" maxLength={200} />
              </div>
              <div className="form-group">
                <label htmlFor="a-about">Your experience</label>
                <textarea id="a-about" name="about" className="input-field" rows={5} required minLength={10} maxLength={2000} />
              </div>
              <div className="form-group">
                <label htmlFor="a-cv">CV (optional, PDF or Word, up to 3 MB)</label>
                <input id="a-cv" name="cv" type="file" className="input-field" accept=".pdf,.doc,.docx" />
              </div>
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
              <p className="apply-note">We use these details only to consider your application and keep them for up to six months. See our <a href="/privacy">privacy policy</a>.</p>
              {error && <p role="alert" className="apply-error">{error}</p>}
              <button className="btn" disabled={busy}>{busy ? "Sending..." : "Send application"}</button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
