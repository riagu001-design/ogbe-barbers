import Link from "next/link";
import { getTeam } from "@/lib/team";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const team = (await getTeam()).filter((m) => m.visible);
  return (
    <div className="team-container">
      <div className="section-header">
        <h1>Meet Our Barbers &amp; Stylists</h1>
        <p>Choose who you would like to book with.</p>
      </div>

      {!team.length && <p className="notice">Call 07501 774197 to book with our team.</p>}

      <div className="team-grid">
        {team.map((m) => (
          <div key={m.id} className="team-profile-card">
            <div className="profile-image-wrap">
              {m.photo ? <img className="profile-photo" src={m.photo} alt={m.name} /> : <div className="profile-monogram" aria-hidden="true"><span>{m.name.charAt(0)}</span></div>}
              <span className="role-badge">{m.role}</span>
            </div>
            <div className="profile-body">
              <h2>{m.name}</h2>
              {m.bio && <p className="bio-text">{m.bio}</p>}
              {m.specialities && (
                <ul className="spec-tags">
                  {m.specialities.split(",").map((s) => s.trim()).filter(Boolean).map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              )}
              {(m.days || m.hours) && (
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
