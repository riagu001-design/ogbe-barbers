import "./globals.css";
import "./polish.css";
import Link from "next/link";

export const metadata = {
  title: "OGBE Barbers & Salon | Luxury Grooming & Hair Salon in Walsall",
  description: "Walsall's premier barbershop & hair salon at 14–16 Bridge Street, WS1 1HP. Elevate Your Image with professional haircuts, skin fades, braids, locs, and digital gift cards.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/images/logo.jpeg" }
};

const links = [
  ["/about", "About Us"],
  ["/services", "Services & Pricing"],
  ["/book", "Book Appointment"],
  ["/gift-cards", "Gift Cards"],
  ["/team", "Our Team"],
  ["/gallery", "Gallery"],
  ["/shop", "Shop"],
  ["/rewards", "OGBE Rewards"],
  ["/careers", "Careers"],
  ["/contact", "Contact Us"],
  ["/account", "My Account"]
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <header className="site-header">
          <Link href="/" className="logo-link" aria-label="OGBE Barbers and Salon Home">
            <img src="/images/logo.jpeg" alt="OGBE Barbers & Salon - Elevate Your Image" className="site-logo" />
          </Link>
          <nav aria-label="Main Navigation">
            {links.map(([href, label]) => {
              const isGift = href === "/gift-cards";
              return (
                <Link
                  key={href}
                  href={href}
                  className={`nav-item ${isGift ? "nav-gift-highlight" : ""}`}
                >
                  {isGift ? "🎁 Digital Gift Cards" : label}
                </Link>
              );
            })}
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="footer-brand">
            <img src="/images/logo.jpeg" alt="OGBE Logo" className="footer-logo" />
            <p className="footer-motto">Quality. Style. Culture. Confidence.</p>
            <p className="footer-tagline">ELEVATE YOUR IMAGE</p>
          </div>
          <div className="footer-info">
            <p><strong>Address:</strong> 14–16 Bridge Street, Walsall, WS1 1HP, United Kingdom</p>
            <p><strong>Telephone:</strong> <a href="tel:07501774197">07501 774197</a></p>
            <p><strong>Opening Hours:</strong> Mon–Sat: 9:00 AM – 8:30 PM | Sun: 10:00 AM – 6:30 PM</p>
            <p>Appointments and walk-ins welcome.</p>
          </div>
          <div className="footer-copy">
            <p>&copy; {new Date().getFullYear()} OGBE Barbers &amp; Salon. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
