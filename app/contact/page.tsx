export default function ContactPage() {
  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">CONNECT WITH US</span>
        <h1>Contact OGBE Barbers &amp; Salon</h1>
        <p>Appointments and walk-ins welcome at 14–16 Bridge Street, Walsall, WS1 1HP.</p>
      </div>

      <div className="contact-main-grid">
        <div className="contact-info-card">
          <h2>Salon Address</h2>
          <p><strong>OGBE Barbers &amp; Salon</strong></p>
          <p>14–16 Bridge Street</p>
          <p>Walsall, WS1 1HP, United Kingdom</p>

          <h3 style={{ marginTop: "1.5rem", color: "var(--gold)" }}>Direct Inquiries</h3>
          <p>Telephone: <a href="tel:07501774197">07501 774197</a></p>
          <p>WhatsApp: <a href="https://wa.me/447501774197" target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a></p>
          <p>Email: <a href="mailto:info@ogbebarber.co.uk">info@ogbebarber.co.uk</a></p>
          <p>Socials: @ogbebarber</p>

          <h3 style={{ marginTop: "1.5rem", color: "var(--gold)" }}>Opening Times</h3>
          <ul style={{ listStyle: "none" }}>
            <li><strong>Monday – Saturday:</strong> 9:00 AM – 8:30 PM</li>
            <li><strong>Sunday:</strong> 10:00 AM – 6:30 PM</li>
          </ul>

          <div style={{ marginTop: "1.5rem" }}>
            <a href="tel:07501774197" className="btn btn-primary" style={{ marginRight: "0.8rem" }}>Call 07501 774197</a>
            <a href="https://wa.me/447501774197" className="btn btn-outline" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        </div>

        <div className="map-wrapper">
          <iframe
            title="OGBE Barbers & Salon Google Map"
            width="100%"
            height="450"
            style={{ border: 0, borderRadius: "8px" }}
            loading="lazy"
            src="https://www.google.com/maps?q=14-16+Bridge+Street+Walsall+WS1+1HP&output=embed"
          />
        </div>
      </div>
    </div>
  );
}
