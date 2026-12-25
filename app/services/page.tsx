import Link from "next/link";
import { barberingServices, salonServices } from "@/lib/menu";
import { getServicePhotos } from "@/lib/service-photos";

export const dynamic = "force-dynamic";

export const metadata = { title: "Prices and services | OGBE Barbers & Salon", description: "Haircuts, beards, braids, cornrows, twists and locs with prices and times, in Walsall.", alternates: { canonical: "/services" } };

export default async function ServicesPage() {
  const photos = await getServicePhotos().catch(() => ({}) as Record<string, string>);
  return (
    <div className="services-container">
      <div className="section-header">
        <span className="badge">OFFICIAL MENU</span>
        <h1>Services &amp; Pricing</h1>
        <p>Precision barbering, braids, locs, and professional styling at 14–16 Bridge Street, Walsall.</p>
      </div>

      <nav className="jump" aria-label="Jump to"><a className="btn" href="#barbering">Barbering</a><a className="btn" href="#salon">Braids and salon</a></nav>

      <div className="menu-columns">
        <section className="menu-column" id="barbering">
          <h2>Barbering &amp; Grooming</h2>
          <div className="service-list">
            {barberingServices.map((s, idx) => (
              <div key={idx} className="service-row">
                {photos[s.name] && <img className="s-photo" src={photos[s.name]} alt={`${s.name} at OGBE`} loading="lazy" />}
                <div className="s-info">
                  <span className="s-cat">{s.category}</span>
                  <h3>{s.name}</h3>
                  <span className="s-duration">{s.duration}</span>
                </div>
                <div className="s-action">
                  <span className="s-price">{s.price}</span>
                  <Link href={`/book?service=${encodeURIComponent(s.name)}`} className="btn btn-outline s-btn">
                    Book
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="menu-column" id="salon">
          <h2>Braids, Weaving &amp; Salon</h2>
          <div className="service-list">
            {salonServices.map((s, idx) => (
              <div key={idx} className="service-row">
                {photos[s.name] && <img className="s-photo" src={photos[s.name]} alt={`${s.name} at OGBE`} loading="lazy" />}
                <div className="s-info">
                  <span className="s-cat">{s.category}</span>
                  <h3>{s.name}</h3>
                  <span className="s-duration">{s.duration}</span>
                </div>
                <div className="s-action">
                  <span className="s-price">{s.price}</span>
                  <Link href={`/book?service=${encodeURIComponent(s.name)}`} className="btn btn-outline s-btn">
                    Book
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
