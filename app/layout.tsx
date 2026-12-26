import "./globals.css";
import Link from "next/link";
import SiteHeader from "./components/SiteHeader";
import CookieBanner from "./components/CookieBanner";

export const metadata = {
  metadataBase: new URL("https://ogbebarber.co.uk"),
  title: "OGBE Barbers & Salon | Barber & Hair Salon in Walsall",
  description: "Barbershop and hair salon at 14-16 Bridge Street, Walsall WS1 1HP. Skin fades, beard grooming, braids, locs and gift cards. Appointments and walk-ins welcome.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/images/icon.png" },
  openGraph: { title: "OGBE Barbers & Salon - Walsall", description: "Elevate Your Image.", images: ["/images/hero.jpeg"], locale: "en_GB" }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: "OGBE Barbers & Salon",
  telephone: "+447501774197",
  email: "ogbebarbers@gmail.com",
  sameAs: ["https://www.tiktok.com/@ogbebarbersalon", "https://www.instagram.com/ogbebarbersalon/", "https://www.facebook.com/ogbebarbersalon"],
  image: "/images/hero.jpeg",
  address: { "@type": "PostalAddress", streetAddress: "14-16 Bridge Street", addressLocality: "Walsall", postalCode: "WS1 1HP", addressCountry: "GB" },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], opens: "09:00", closes: "20:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "10:00", closes: "18:30" }
  ]
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#main" className="rd-skip">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <footer className="rd-footer">
          <div className="rd-footer-grid">
            <div>
              <img src="/home/img/word.webp" alt="OGBE Barbers & Salon" width="200" height="81" />
              <p>Elevate Your Image.</p>
            </div>
            <div>
              <h4>Visit</h4>
              <p>14-16 Bridge Street<br />Walsall, WS1 1HP<br />United Kingdom</p>
              <p><a href="tel:07501774197">07501 774197</a><br /><a href="https://wa.me/447501774197" target="_blank" rel="noopener noreferrer">WhatsApp us</a><br /><a href="mailto:ogbebarbers@gmail.com">ogbebarbers@gmail.com</a></p>
              <p><a href="https://www.tiktok.com/@ogbebarbersalon" target="_blank" rel="noopener noreferrer">TikTok</a><br /><a href="https://www.instagram.com/ogbebarbersalon/" target="_blank" rel="noopener noreferrer">Instagram</a><br /><a href="https://www.facebook.com/ogbebarbersalon" target="_blank" rel="noopener noreferrer">Facebook</a></p>
            </div>
            <div>
              <h4>Opening Hours</h4>
              <p>Mon-Sat: 9:00 AM - 8:30 PM<br />Sun: 10:00 AM - 6:30 PM<br />Late night Mon-Sat: 9:00 PM - 12:30 AM, by appointment only, £5 extra</p>
              <p>Appointments and walk-ins welcome.</p>
            </div>
            <div>
              <h4>Explore</h4>
              <p><Link href="/book">Book</Link><br /><Link href="/queue">Live queue</Link><br /><Link href="/services">Services</Link><br /><Link href="/gift-cards">Gift Cards</Link><br /><Link href="/rewards">Membership</Link><br /><Link href="/account">My account</Link><br /><Link href="/staff">Staff login</Link><br /><Link href="/careers">Careers</Link></p>
              <p><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/cancellation">Cancellations</Link></p>
            </div>
          </div>
          <p className="rd-motto">Quality. Style. Culture. Confidence.</p>
          <div className="footer-copy"><p>&copy; {new Date().getFullYear()} OGBE Barbers &amp; Salon. All rights reserved.</p></div>
        </footer>
        <CookieBanner />
      </body>
    </html>
  );
}
