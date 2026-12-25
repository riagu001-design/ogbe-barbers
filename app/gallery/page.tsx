import Link from "next/link";

export const metadata = { title: "Gallery | OGBE Barbers & Salon", description: "Pictures inside OGBE Barbers & Salon, 14-16 Bridge Street, Walsall.", alternates: { canonical: "/gallery" } };

export default function GalleryPage() {
  const galleryItems = [
    { src: "/images/hero.jpeg", title: "The Salon Floor", desc: "Arched mirrors under honeycomb lighting." },
    { src: "/images/salon-wide.jpeg", title: "The Stations", desc: "Gold slat walls, arch mirrors, and leather chairs." },
    { src: "/images/salon-vertical.jpeg", title: "Signature Barber Chair", desc: "Hexagonal honeycomb ceiling illumination." }
  ];

  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">INSIDE THE SALON</span>
        <h1>Visual Portfolio</h1>
        <p>A glimpse inside 14–16 Bridge Street, Walsall — where master grooming meets bespoke luxury.</p>
      </div>

      <div className="gallery-main-grid">
        {galleryItems.map((item, idx) => (
          <div key={idx} className="gallery-item-card">
            <img src={item.src} alt={item.title} />
            <div className="gallery-desc">
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="actions">
        <Link href="/book" className="btn btn-primary">Book Your Visit</Link>
      </div>
    </div>
  );
}
