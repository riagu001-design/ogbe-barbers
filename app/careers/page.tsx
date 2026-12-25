import Apply from "./Apply";
import BgVideo from "./BgVideo";

export const metadata = { title: "Careers | OGBE Barbers & Salon", description: "Work at OGBE Barbers & Salon in Walsall.", alternates: { canonical: "/careers" } };

export default function CareersPage() {
  return (
    <div className="content-page-container">
      <BgVideo />
      <div className="section-header">
        <span className="badge">JOIN THE MOVEMENT</span>
        <h1>Careers at OGBE</h1>
        <p>Be part of Walsall's most prestigious grooming and hair styling establishment.</p>
      </div>

      <div className="principle-banner">
        <h2>Why Build Your Career at 14–16 Bridge Street?</h2>
        <p>
          We offer high walk-in footfall in central Walsall, marketing support and a luxury work environment. For barbers and stylists, every payment is divided into three: you keep two parts and the shop keeps one. Tax comes out of your share.
        </p>
      </div>

      <Apply />
    </div>
  );
}
