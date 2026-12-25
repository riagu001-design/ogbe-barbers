import Link from "next/link";

export const metadata = { title: "About us | OGBE Barbers & Salon", description: "OGBE Barbers & Salon on Bridge Street, Walsall: who we are and what we do.", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">CULTURE · HERITAGE · CRAFT</span>
        <h1>About OGBE Barbers &amp; Salon</h1>
        <p>Elevating Walsall's grooming standards through timeless African heritage and master precision.</p>
      </div>

      <div className="about-hero-grid">
        <div className="about-text">
          <h2>Where Culture Meets Style</h2>
          <p>
            Conveniently situated in the heart of Walsall at <strong>14–16 Bridge Street (WS1 1HP)</strong>, OGBE Barbers &amp; Salon was founded with a singular purpose: to deliver an uncompromising luxury grooming experience for men, women, and children of all hair textures.
          </p>
          <p>
            From sharp precision skin fades, hot towel beard sculpting, and shape-ups to intricate knotless braids, Ghana weaving, and dreadlocks maintenance, our salon celebrates African culture, community pride, and master craftsmanship.
          </p>
          <div className="stat-callouts">
            <div className="stat-pill"><strong>14–16</strong> Bridge St, Walsall</div>
            <div className="stat-pill"><strong>7 Days</strong> Open Weekly</div>
            <div className="stat-pill"><strong>38+</strong> Precision Services</div>
          </div>
        </div>
        <div className="about-media">
          <img src="/images/hero.jpeg" alt="Inside OGBE Barbers & Salon" />
        </div>
      </div>

      <section className="principle-banner">
        <h2>The OGBE 369 Philosophy</h2>
        <div className="principle-grid">
          <div className="p-card">
            <h3>3 · Mindset</h3>
            <p>Focus, Discipline, and Consistency in every cut and style.</p>
          </div>
          <div className="p-card">
            <h3>6 · Services</h3>
            <p>Master Haircuts, Skin Fades, Beard Grooming, Locs, Braids &amp; Professional Styling.</p>
          </div>
          <div className="p-card">
            <h3>9 · Excellence</h3>
            <p>Quality, Style, Confidence, Satisfaction, Community, Legacy, Growth, Energy, and Cultural Impact.</p>
          </div>
        </div>
      </section>

      <div className="values-grid">
        <div className="value-card">
          <h3>Unrivalled Precision</h3>
          <p>We do not cut corners. Every taper, beard line, and braid partition is executed with surgical accuracy.</p>
        </div>
        <div className="value-card">
          <h3>Welcoming Sanctuary</h3>
          <p>Gold-slatted walls, custom honeycomb lighting, and comfortable seating designed to make every client feel like royalty.</p>
        </div>
        <div className="value-card">
          <h3>Appointments &amp; Walk-Ins</h3>
          <p>Book online with a £5 deposit to confirm your time, or walk right in off Bridge Street. Everyone is welcome.</p>
        </div>
      </div>

      <div className="actions">
        <Link href="/book" className="btn btn-primary">Book an Appointment</Link>
        <Link href="/services" className="btn btn-outline">Explore Our Services</Link>
      </div>
    </div>
  );
}
