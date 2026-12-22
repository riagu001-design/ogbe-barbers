import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-overlay">
          <span className="badge">OGBE BARBERS &amp; SALON · WALSALL</span>
          <h1>Elevate Your Image.</h1>
          <p className="subheading">
            Where culture meets style. Experience premium haircuts, professional grooming and exceptional hairstyling for men, women and children.
          </p>
          <div className="action-buttons">
            <Link className="btn btn-primary" href="/book">Book an Appointment</Link>
            <Link className="btn btn-outline" href="/services">Explore Our Services</Link>
            <Link className="btn btn-outline" href="/team">Meet Our Team</Link>
          </div>
        </div>
      </section>

      <section className="featured-section">
        <div className="section-header">
          <h2>Signature Experience</h2>
          <p>Rooted in African heritage and contemporary master barbering.</p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <h3>Master Barbering</h3>
            <p>Skin fades, sharp shape-ups, classic tapers, and precision beard grooming crafted with artisanal attention to detail.</p>
          </div>
          <div className="feature-card">
            <h3>Salon &amp; Loc Mastery</h3>
            <p>Knotless braids, box braids, cornrows, Ghana weaving, dreadlocks, twists, and loc maintenance for all hair textures.</p>
          </div>
          <div className="feature-card">
            <h3>Luxury Salon Atmosphere</h3>
            <p>Gold-trimmed barber stations, bespoke arch mirrors, premium treatment leather chairs, and authentic cultural wall art.</p>
          </div>
        </div>
      </section>

      <section className="gallery-preview">
        <div className="section-header">
          <h2>Inside 14–16 Bridge Street</h2>
          <p>Take a look inside our Walsall salon.</p>
        </div>
        <div className="gallery-grid">
          <img src="/images/salon-wide.jpeg" alt="OGBE Barbershop interior with gold slatting and arch mirrors" />
          <img src="/images/hero.jpeg" alt="Master barbers grooming clients at OGBE Barbers & Salon" />
          <img src="/images/salon-vertical.jpeg" alt="Barber station with bespoke hexagon honeycomb lighting" />
        </div>
        <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
          <Link href="/gallery" className="btn btn-outline">View Full Gallery</Link>
        </div>
      </section>

      <section className="visit-section">
        <div className="visit-grid">
          <div className="visit-details">
            <h2>Visit Our Salon</h2>
            <p>14–16 Bridge Street, Walsall, WS1 1HP, United Kingdom</p>
            <h3>Opening Hours</h3>
            <ul>
              <li><strong>Monday – Saturday:</strong> 9:00 AM – 8:30 PM</li>
              <li><strong>Sunday:</strong> 10:00 AM – 6:30 PM</li>
            </ul>
            <p className="walkins-tag">Appointments and walk-ins welcome.</p>
            <div className="contact-actions">
              <a className="btn btn-primary" href="tel:07501774197">Call 07501 774197</a>
              <a className="btn btn-outline" href="https://wa.me/447501774197" target="_blank" rel="noopener noreferrer">WhatsApp Enquiry</a>
            </div>
          </div>
          <div className="map-embed">
            <iframe
              title="OGBE Barbers & Salon Location Map"
              width="100%"
              height="380"
              style={{ border: 0, borderRadius: "8px" }}
              loading="lazy"
              src="https://www.google.com/maps?q=14-16+Bridge+Street+Walsall+WS1+1HP&output=embed"
            />
          </div>
        </div>
      </section>
    </>
  );
}
