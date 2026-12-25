import Link from "next/link";
import { getHours } from "@/lib/staff";
import { weekLines } from "@/lib/staff-types";
import { getTeam } from "@/lib/team";

export const dynamic = "force-dynamic";

export const metadata = { title: "Our barbers and stylists | OGBE Barbers & Salon", description: "Meet the OGBE barbers and stylists in Walsall and book the one you want.", alternates: { canonical: "/team" } };

export default async function TeamPage() {
  const team = (await getTeam()).filter((m) => m.visible);
  const saved = await getHours().catch(() => ({}) as Awaited<ReturnType<typeof getHours>>);
  return (
    <div className="team-container">
      <div className="section-header">
        <span className="badge">MASTER CRAFTSMEN &amp; ARTISANS</span>
        <h1>Meet Our Barbers &amp; Stylists</h1>
        <p>Expert grooming and hair styling professionals dedicated to elevating your image.</p>
      </div>

      {!team.length && <p className="notice">Call 07501 774197 to book with our team.</p>}

      <div className="team-grid">
        {team.map((m) => (
          <div key={m.id} className="team-profile-card">
            <div className="profile-image-wrap">
              {m.photo ? <img className="profile-photo" src={m.photo} alt={m.name} /> : <div className="profile-monogram" aria-label={`${m.name} - ${m.role}`}><span>{m.name.charAt(0)}</span></div>}
              {m.label && <span className="role-badge">{m.label}</span>}
            </div>
            <div className="profile-body">
              <div className="profile-header-meta">
                <h2>{m.name}</h2>
                {m.nickname && <span className="nickname">&quot;{m.nickname}&quot;</span>}
                <p className="role-title">{m.role}</p>
              </div>
              {m.bio && <p className="bio-text">{m.bio}</p>}
              {m.specialities && (
                <div className="spec-section">
                  <h4>Specialisations:</h4>
                  <ul className="spec-tags">
                    {m.specialities.split(",").map((s) => s.trim()).filter(Boolean).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}
              {saved[m.id] ? (
                <div className="hours-meta">
                  <p><strong>Available:</strong></p>
                  {weekLines(saved[m.id]).map((line) => <p className="time-sub" key={line}>{line}</p>)}
                </div>
              ) : (m.days || m.hours) && (
                <div className="hours-meta">
                  {m.days && <p><strong>Available:</strong> {m.days}</p>}
                  {m.hours && <p className="time-sub">{m.hours}</p>}
                </div>
              )}
              <div className="card-actions">
                <Link href={`/book?staff=${m.id}`} className="btn btn-primary full-btn">Book with {m.name}</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
