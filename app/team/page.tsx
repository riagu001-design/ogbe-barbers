import Link from "next/link";
import { staffDirectory } from "@/lib/staff";

export default function TeamPage() {
  return (
    <div className="team-container">
      <div className="section-header">
        <span className="badge">MASTER CRAFTSMEN &amp; ARTISANS</span>
        <h1>Meet Our Barbers &amp; Stylists</h1>
        <p>Expert grooming and hair styling professionals dedicated to elevating your image.</p>
      </div>

      <div className="team-grid">
        {staffDirectory.map((staff) => (
          <div key={staff.id} className="team-profile-card">
            <div className="profile-image-wrap">
              <div className="profile-monogram" aria-label={`${staff.name} - ${staff.roleTitle}`}><img src="/images/logo.jpeg" alt="" className="monogram-logo" /><span>{staff.name.charAt(0)}</span></div>
              <span className="role-badge">{staff.category.toUpperCase()}</span>
            </div>
            <div className="profile-body">
              <div className="profile-header-meta">
                <h2>{staff.name}</h2>
                {staff.nickname && <span className="nickname">"{staff.nickname}"</span>}
                <p className="role-title">{staff.roleTitle}</p>
              </div>

              <p className="bio-text">{staff.bio}</p>

              <div className="spec-section">
                <h4>Specialisations:</h4>
                <ul className="spec-tags">
                  {staff.specialisations.map((spec, i) => (
                    <li key={i}>{spec}</li>
                  ))}
                </ul>
              </div>

              <div className="hours-meta">
                <p><strong>Available:</strong> {staff.workingDays}</p>
                <p className="time-sub">{staff.workingHours}</p>
              </div>

              <div className="card-actions">
                <Link href={`/book?staff=${staff.id}`} className="btn btn-primary full-btn">
                  Book with {staff.name}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
