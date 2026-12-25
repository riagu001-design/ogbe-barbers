export const metadata = { title: "Contact and opening hours | OGBE Barbers & Salon", description: "Address, telephone, WhatsApp and opening hours for OGBE Barbers & Salon, Walsall.", alternates: { canonical: "/contact" } };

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

          <h3>Direct Inquiries</h3>
          <p>Telephone: <a href="tel:07501774197">07501 774197</a></p>
          <p>WhatsApp: <a href="https://wa.me/447501774197" target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a></p>
          <p>Email: <a href="mailto:ogbebarbers@gmail.com">ogbebarbers@gmail.com</a></p>
          <p>Socials (@ogbebarbersalon): <a href="https://www.tiktok.com/@ogbebarbersalon" target="_blank" rel="noopener noreferrer">TikTok</a> · <a href="https://www.instagram.com/ogbebarbersalon/" target="_blank" rel="noopener noreferrer">Instagram</a> · <a href="https://www.facebook.com/ogbebarbersalon" target="_blank" rel="noopener noreferrer">Facebook</a></p>

          <h3>Opening Times</h3>
          <ul>
            <li><strong>Monday – Saturday:</strong> 9:00 AM – 8:30 PM</li>
            <li><strong>Sunday:</strong> 10:00 AM – 6:30 PM</li>
          </ul>

          <div className="actions">
            <a href="tel:07501774197" className="btn btn-primary">Call 07501 774197</a>
            <a href="https://wa.me/447501774197" className="btn btn-outline" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        </div>

        <div className="map-wrapper">
          <iframe
            title="OGBE Barbers & Salon Google Map"
            loading="lazy"
            src="https://www.google.com/maps?q=14-16+Bridge+Street+Walsall+WS1+1HP&output=embed"
          />
        </div>
      </div>
    </div>
  );
}
