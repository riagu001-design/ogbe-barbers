"use client";
import PayPanel, { type PayStart } from "@/app/components/PayPanel";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { balance, PERIODS, REFERRAL_POINTS, type Package, type PublicCustomer } from "@/lib/package-types";
import { pounds } from "@/lib/staff-types";
import { day, post } from "../components/money";
import MemberCard from "../components/MemberCard";
import { shrink } from "../components/shrink";

type Visit = { id: string; date: string; time: string; services: string[]; staffName: string; status: string };

export default function Account({ me, packages, bookings, today, online = false }: { online?: boolean; me: PublicCustomer | null; packages: Package[]; bookings: Visit[]; today: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", friend: "", website: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState<PayStart | null>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState("");

  // An invite link fills in the friend's member number.
  useEffect(() => {
    const friend = new URLSearchParams(window.location.search).get("ref");
    if (friend) setForm((f) => ({ ...f, friend: friend.slice(0, 20) }));
  }, []);

  const upload = async (blob: Blob) => {
    const body = new FormData();
    body.append("photo", blob, "photo.jpg");
    const res = await fetch("/api/customer/photo", { method: "POST", body }).catch(() => null);
    return res?.ok ? "" : ((await res?.json().catch(() => null))?.error as string) ?? "Your photo did not upload. Please try again.";
  };

  const pick = async (file?: File) => {
    if (!file) return;
    try {
      const blob = await shrink(file);
      setMessage("");
      if (!me) { setPhoto(blob); setPreview(URL.createObjectURL(blob)); return; }
      setBusy(true);
      const problem = await upload(blob);
      setBusy(false);
      setMessage(problem || "Photo saved.");
      if (!problem) router.refresh();
    } catch {
      setMessage("That photo could not be opened. Try a JPG or PNG.");
    }
  };

  const field = (key: keyof typeof form, label: string, type: string, auto: string) => (
    <label className="form-group"><span className="label">{label}</span>
      <input className="input-field" type={type} autoComplete={auto} required minLength={key === "password" && mode === "signup" ? 8 : undefined} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  const send = async (body: object, done: string) => {
    setBusy(true);
    const problem = await post("/api/customer/me", body);
    setBusy(false);
    setMessage(problem || done);
    if (!problem) router.refresh();
  };

  if (!me) return (
    <div className="dash-container">
      <div className="dash-header"><div><h1>My account</h1><p>Save your details, see your bookings and earn reward points.</p></div></div>
      <div className="dash-nav">
        {([["signup", "Create account"], ["login", "Sign in"]] as const).map(([key, label]) => <button type="button" key={key} aria-pressed={mode === key} className={`dash-tab ${mode === key ? "active" : ""}`} onClick={() => { setMode(key); setMessage(""); }}>{label}</button>)}
      </div>
      <form className="admin-card owner-login" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setMessage("");
        const problem = await post("/api/customer/session", { ...form, action: mode });
        if (!problem) {
          if (mode === "signup" && photo && (await upload(photo))) window.alert("Your account is ready, but the photo did not upload. Add it on the next screen.");
          return window.location.reload();
        }
        setMessage(problem); setBusy(false);
      }}>
        {mode === "signup" && field("name", "Full name", "text", "name")}
        {field("email", "Email address", "email", "email")}
        {mode === "signup" && field("phone", "Telephone", "tel", "tel")}
        {field("password", mode === "signup" ? "Password (8 characters or more)" : "Password", "password", mode === "signup" ? "new-password" : "current-password")}
        {mode === "signup" && <label className="form-group"><span className="label">Friend&rsquo;s member number (optional)</span>
          <input className="input-field" placeholder="OGBE-123456" autoComplete="off" value={form.friend} onChange={(e) => setForm({ ...form, friend: e.target.value.trim() })} />
        </label>}
        {mode === "signup" && <div className="owner-photo">
          {preview ? <img src={preview} alt="Chosen photo" /> : <span aria-hidden="true">?</span>}
          <label className="form-group"><span className="label">Profile picture for your card (optional)</span><input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0])} /></label>
        </div>}
        <input type="checkbox" name="trap" checked={form.website !== ""} onChange={(e) => setForm({ ...form, website: e.target.checked ? "yes" : "" })} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
        {message && <p className="notice" role="alert">{message}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}</button>
        <p className="hint">{mode === "signup" ? <>See our <a href="/privacy">Privacy Policy</a>.</> : "Forgotten your password? Call 07501 774197 and we will reset it."}</p>
      </form>
    </div>
  );

  const pay = async (packageId: string) => {
    setBusy(true);
    setMessage("");
    const res = await fetch("/api/checkout/membership", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ packageId }) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (data?.url) return window.location.assign(data.url);
    setBusy(false);
    if (data?.clientSecret) return setPaying(data);
    setMessage(data?.error ?? "The payment page did not open. Please try again.");
  };

  const points = balance(me);
  const plans = packages.filter((p) => p.kind === "membership");
  const rewards = packages.filter((p) => p.kind === "reward").sort((a, b) => a.points - b.points);
  const m = me.membership;

  return (
    <div className="dash-container">
      {paying && <PayPanel pay={paying} onClose={() => setPaying(null)} />}
      <div className="dash-header">
        <div><h1>Hello, {me.name}</h1><p>{me.email} · {me.phone}</p></div>
        <div className="dash-actions">
          <Link href="/book" className="btn btn-primary">Book now</Link>
          <button type="button" className="btn" onClick={async () => { await fetch("/api/customer/session", { method: "DELETE" }); window.location.reload(); }}>Sign out</button>
        </div>
      </div>
      {message && <p className="notice toast" role="status">{message}</p>}

      <section className="booking-group">
        <h2>Your membership card</h2>
        <MemberCard me={me} today={today} />
        <label className="btn photo-btn">{busy ? "Saving…" : me.photo ? "Change photo" : "Add your photo"}<input type="file" accept="image/*" disabled={busy} onChange={(e) => pick(e.target.files?.[0])} /></label>
        <p className="hint">Show this card at the salon.</p>
      </section>

      <section className="booking-group">
        <h2>Refer a friend</h2>
        <p className="hint">Send your invite link to someone new. After their first paid visit, booked online while signed in, you each get {REFERRAL_POINTS} bonus points.</p>
        <button type="button" className="btn" onClick={async () => {
          const link = `${window.location.origin}/account?ref=${me.number}`;
          try { await navigator.clipboard.writeText(link); setMessage("Invite link copied."); } catch { setMessage(`Your invite link: ${link}`); }
        }}>Copy my invite link</button>
      </section>

      <section className="booking-group">
        <h2>Your bookings</h2>
        {!bookings.length && <p>No upcoming bookings made from this account.</p>}
        <ul>{bookings.map((b) => <li className="statement-row" key={b.id}><span>{day(b.date)}, {b.time} · {b.services.join(", ")} with {b.staffName}</span><span>{b.status === "confirmed" ? "Confirmed" : "Waiting for the salon"}</span></li>)}</ul>
      </section>

      <section className="booking-group">
        <h2>Reward points: {points}</h2>
        <ul>{rewards.map((r) => <li className="statement-row" key={r.id}><span><strong>{r.name}</strong> · {r.points} points</span><span>{points >= r.points ? "Ready: ask for it at the salon" : `${r.points - points} more to go`}</span></li>)}</ul>
        {!rewards.length && <p>Rewards are coming soon. Your points are saved.</p>}
        {me.points.length > 0 && <><h3>History</h3><ul>{[...me.points].reverse().slice(0, 10).map((p) => <li className="statement-row" key={p.id}><span>{day(p.date)} · {p.note}</span><span>{p.points > 0 ? "+" : ""}{p.points}</span></li>)}</ul></>}
      </section>

      <section className="booking-group">
        <h2>Membership</h2>
        {m && <div className="admin-card">
          <h3>{m.name}</h3>
          <p>{m.status === "requested" ? "Requested. Pay at the salon and we will start it." : m.until && m.until < today ? `Ended ${day(m.until)}. Renew at the salon.` : m.subscriptionId ? (m.ending ? `Cancelled. Yours until ${day(m.until)}.` : `Active. Renews ${day(m.until)}.`) : m.until ? `Active until ${day(m.until)}.` : "Active."}</p>
          {m.subscriptionId && !m.ending && <button type="button" className="btn" disabled={busy} onClick={() => window.confirm("Cancel your membership? You keep it until the date shown and are not charged again.") && send({ action: "leave" }, "Membership cancelled. You will not be charged again.")}>Cancel membership</button>}
          {m.status === "requested" && <button type="button" className="btn" disabled={busy} onClick={() => send({ action: "leave" }, "Request cancelled.")}>Cancel request</button>}
        </div>}
        {online && <p className="hint">Paid by card, handled securely by Stripe. Monthly and yearly plans renew automatically until you cancel here.</p>}
        {(!m || m.status === "requested") && <div className="values-grid">
          {plans.filter((p) => p.id !== m?.packageId).map((p) => (
            <div className="value-card" key={p.id}>
              <h3>{p.name}</h3>
              <p className="package-price">{pounds(p.pricePence)} {PERIODS[p.period]}</p>
              <p className="package-details">{p.details}</p>
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => online ? pay(p.id) : send({ action: "join", packageId: p.id }, "Request sent. Pay at the salon to start it.")}>{online ? "Join and pay" : "Ask to join"}</button>
            </div>
          ))}
        </div>}
        {!m && !plans.length && <p>Membership packages are coming soon.</p>}
      </section>

      <section className="booking-group">
        <button type="button" className="btn" disabled={busy} onClick={() => window.confirm("Delete your account, photo, points and membership for good?") && send({ action: "delete" }, "Account deleted.")}>Delete my account</button>
      </section>
    </div>
  );
}
