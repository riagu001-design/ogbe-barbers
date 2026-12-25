import Link from "next/link";
import { getGallery } from "@/lib/gallery";
import { starterPhotos } from "@/lib/gallery-types";

export const metadata = { title: "Gallery | OGBE Barbers & Salon", description: "Pictures inside OGBE Barbers & Salon, 14-16 Bridge Street, Walsall.", alternates: { canonical: "/gallery" } };

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const all = await getGallery().catch(() => starterPhotos);
  const uploads = all.filter((p) => p.src.startsWith("/api/"));
  const salon = all.filter((p) => !p.src.startsWith("/api/"));

  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">INSIDE THE SALON</span>
        <h1>Visual Portfolio</h1>
        <p>A glimpse inside 14–16 Bridge Street, Walsall — where master grooming meets bespoke luxury.</p>
      </div>

      {uploads.length > 0 && (
        <div className="gallery-uploads">
          {uploads.map((p) => (
            <figure key={p.src}>
              <img src={p.src} alt={p.title || "Photo from OGBE Barbers & Salon"} loading="lazy" />
              {p.title && <figcaption>{p.title}</figcaption>}
            </figure>
          ))}
        </div>
      )}

      {salon.length > 0 && (
        <div className="gallery-main-grid">
          {salon.map((p) => (
            <div key={p.src} className="gallery-item-card">
              <img src={p.src} alt={p.title} />
              <div className="gallery-desc">
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="actions">
        <Link href="/book" className="btn btn-primary">Book Your Visit</Link>
      </div>
    </div>
  );
}
