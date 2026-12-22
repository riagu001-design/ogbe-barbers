import Link from "next/link";

const featured = [
  { name: "Skin Fades & Haircuts", from: "From £17", text: "Precision cuts, tapers and fades for men, with beard and shape-up add-ons.", href: "/services" },
  { name: "Braids & Cornrows", from: "From £20", text: "Cornrows, knotless and box braids, Ghana weaving, twists and crochet.", href: "/services" },
  { name: "Locs & Treatments", from: "From £60", text: "Dread loc creation and maintenance, relaxing and tints.", href: "/services" },
  { name: "Kids & Seniors", from: "From £7", text: "Youth cuts and shape-ups, plus senior citizen haircuts (65+).", href: "/services" }
];

export default function Home() {
  return (
    <>
      <section className="rd-hero">
        <img src="/images/hero.jpeg" alt="Barbers at work inside OGBE Barbers & Salon" className="rd-hero-img" />
        <div className="rd-hero-shade" />
        <div className="rd-hero-copy">
          <span className="rd-eyebrow">Walsall · Barbers &amp; Salon</span>
          <h1>Elevate Your Image.</h1>
          <p>Where culture meets style. Experience premium haircuts, professional grooming and exceptional hairstyling for men, women and children.</p>
          <div className="rd-actions">
            <Link className="btn btn-primary" href="/book">Book an Appointment</Link>
            <Link className="btn btn-outline" href="/services">Explore Our Services</Link>
            <Link className="btn btn-outline" href="/team">Meet Our Team</Link>
          </div>
        </div>
      </section>

      <section className="rd-section">
        <div className="rd-head"><span className="rd-eyebrow">What we do</span><h2>Featured Services</h2><div className="rd-rule" /></div>
        <div className="rd-cards">
          {featured.map((f) => (
            <Link key={f.name} href={f.href} className="rd-card">
              <span className="rd-from">{f.from}</span>
              <h3>{f.name}</h3>
              <p>{f.text}</p>
              <span className="rd-link">View prices →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rd-section rd-split">
        <div>
          <span className="rd-eyebrow">The Salon</span>
          <h2>Inside 14-16 Bridge Street</h2>
          <div className="rd-rule left" />
          <p>Gold-trimmed stations, arch mirrors, leather chairs and honeycomb lighting, built around African heritage and master barbering.</p>
          <Link href="/gallery" className="btn btn-outline">View Gallery</Link>
        </div>
        <div className="rd-photo-stack">
          <img src="/images/salon-wide.jpeg" alt="OGBE salon interior with gold slatting and arch mirrors" />
          <img src="/images/salon-vertical.jpeg" alt="Barber station with honeycomb lighting" />
        </div>
      </section>

      <section className="rd-section">
        <div className="rd-head"><span className="rd-eyebrow">Plan your visit</span><h2>Hours &amp; Location</h2><div className="rd-rule" /></div>
        <div className="rd-visit">
          <div className="rd-visit-info">
            <h3>Opening Hours</h3>
            <p><strong>Monday - Saturday</strong><br />9:00 AM - 8:30 PM</p>
            <p><strong>Sunday</strong><br />10:00 AM - 6:30 PM</p>
            <p className="rd-walkin">Appointments and walk-ins welcome.</p>
            <h3>Address</h3>
            <p>14-16 Bridge Street, Walsall, WS1 1HP, United Kingdom</p>
            <div className="rd-actions">
              <a className="btn btn-primary" href="tel:07501774197">Call 07501 774197</a>
              <a className="btn btn-outline" href="https://wa.me/447501774197" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </div>
          </div>
          <iframe title="OGBE Barbers & Salon map" loading="lazy" src="https://www.google.com/maps?q=14-16+Bridge+Street+Walsall+WS1+1HP&output=embed" />
        </div>
      </section>

      <section className="rd-banner">
        <h2>Give the gift of a fresh look</h2>
        <p>Digital gift cards for any service.</p>
        <Link href="/gift-cards" className="btn btn-primary">Buy a Gift Card</Link>
      </section>
    </>
  );
}
