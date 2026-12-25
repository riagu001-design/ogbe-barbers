import Link from "next/link";

export const metadata = { title: "Careers | OGBE Barbers & Salon", description: "Work at OGBE Barbers & Salon in Walsall.", alternates: { canonical: "/careers" } };

export default function CareersPage() {
  const jobs = [
    { title: "Master Barber / Fader", type: "Full-Time / Commission", req: "Experienced in skin fades, beard sculpting & shape-ups. Strong client rapport." },
    { title: "Lead Braider & Natural Hair Stylist", type: "Full-Time / Commission", req: "Proficiency in knotless braids, cornrows, twists and loc maintenance." },
    { title: "Salon Receptionist & Front-of-House", type: "Part-Time", req: "Professional customer service, booking management and walk-in coordination." }
  ];

  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">JOIN THE MOVEMENT</span>
        <h1>Careers at OGBE</h1>
        <p>Be part of Walsall's most prestigious grooming and hair styling establishment.</p>
      </div>

      <div className="principle-banner">
        <h2>Why Build Your Career at 14–16 Bridge Street?</h2>
        <p>
          We offer high walk-in footfall in central Walsall, marketing support and a luxury work environment. For barbers and stylists, every payment is divided into three: you keep two parts and the shop keeps one. Tax comes out of your share.
        </p>
      </div>

      <div className="jobs-grid">
        {jobs.map((job, idx) => (
          <div key={idx} className="job-card">
            <span className="badge">{job.type}</span>
            <h3>{job.title}</h3>
            <p>{job.req}</p>
            <a href="mailto:ogbebarbers@gmail.com?subject=Application for OGBE Position" className="btn btn-outline" style={{ marginTop: "1rem" }}>
              Apply Now
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
