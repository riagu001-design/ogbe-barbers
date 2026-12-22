import Link from "next/link";

const barberingServices = [
  { category: "Adult", name: "Haircut Only", price: "£17", duration: "30 mins" },
  { category: "Adult", name: "Haircut & Beard", price: "£20", duration: "45 mins" },
  { category: "Adult", name: "Beard Only", price: "£10", duration: "20 mins" },
  { category: "Adult", name: "Shape Up", price: "£10", duration: "20 mins" },
  { category: "Adult", name: "Shape Up & Beard", price: "£12", duration: "25 mins" },
  { category: "Women", name: "Women's Haircut", price: "£15", duration: "30 mins" },
  { category: "Senior Citizens", name: "Senior Citizens Haircut (Age 65+)", price: "£12", duration: "30 mins" },
  { category: "Youth", name: "Youth Haircut (Age 0–13 / Shape Up)", price: "£12", duration: "25 mins" },
  { category: "Youth", name: "Youth Haircut (Age 14–18)", price: "£15", duration: "30 mins" },
  { category: "Youth", name: "Youth Shape Up", price: "£7", duration: "15 mins" },
  { category: "Youth", name: "Youth Shape Up & Beard", price: "£10", duration: "20 mins" },
  { category: "Dread Locs", name: "Dread Locs (Length & Style Dependent)", price: "£60 – £200", duration: "120+ mins" },
  { category: "Extras & Treatments", name: "Haircut & Tints", price: "£35 – £50", duration: "60 mins" },
  { category: "Extras & Treatments", name: "Haircut & Relaxing", price: "£30", duration: "60 mins" },
  { category: "Extras & Treatments", name: "Haircut, Relaxing & Tinting", price: "£60", duration: "90 mins" }
];

const salonServices = [
  { category: "Cornrows & Weaving", name: "Cornrows", price: "£20", duration: "45 mins" },
  { category: "Cornrows & Weaving", name: "Didi", price: "£20", duration: "45 mins" },
  { category: "Cornrows & Weaving", name: "Ghana Weaving", price: "£50 upwards", duration: "90 mins" },
  { category: "Cornrows & Weaving", name: "Sleeping Weaving", price: "£25", duration: "60 mins" },
  { category: "Cornrows & Weaving", name: "Cornrows Under Wig", price: "£20 – £30", duration: "45 mins" },
  { category: "Braids & Twists", name: "Box Braids", price: "£60 – £100", duration: "180 mins" },
  { category: "Braids & Twists", name: "Knotless Braids", price: "£70 – £120", duration: "210 mins" },
  { category: "Braids & Twists", name: "Boho Braids", price: "£80 – £140", duration: "240 mins" },
  { category: "Braids & Twists", name: "Two-Step Boho Braids", price: "£70 – £120", duration: "210 mins" },
  { category: "Braids & Twists", name: "Twists", price: "£50 – £90", duration: "150 mins" },
  { category: "Braids & Twists", name: "Crochet Style", price: "£40 – £70", duration: "120 mins" },
  { category: "Men's Hairstyles", name: "Men's Cornrows", price: "£40 upwards", duration: "60 mins" },
  { category: "Men's Hairstyles", name: "Men's Box Braids", price: "£35 – £60", duration: "90 mins" },
  { category: "Children's Hairstyles", name: "Children's Cornrows", price: "£15 – £25", duration: "45 mins" },
  { category: "Children's Hairstyles", name: "Children's Braids", price: "£30 – £60", duration: "90 mins" },
  { category: "Children's Hairstyles", name: "Children's Beads", price: "From £5", duration: "20 mins" },
  { category: "Other Popular Styles", name: "Feed in Braids", price: "£50 – £90", duration: "120 mins" },
  { category: "Other Popular Styles", name: "Larger Knotless Braids", price: "£60 – £100", duration: "150 mins" },
  { category: "Other Popular Styles", name: "Fulani Braids", price: "£60 – £100", duration: "180 mins" },
  { category: "Other Popular Styles", name: "Ponytail", price: "£50 – £90", duration: "120 mins" },
  { category: "Other Popular Styles", name: "Jumbo Braids", price: "£50 – £90", duration: "120 mins" },
  { category: "Additional Services", name: "Hair Wash & Blowdry", price: "£25", duration: "30 mins" },
  { category: "Additional Services", name: "Beads", price: "£5", duration: "15 mins" }
];

export default function ServicesPage() {
  return (
    <div className="services-container">
      <div className="section-header">
        <span className="badge">OFFICIAL MENU</span>
        <h1>Services &amp; Pricing</h1>
        <p>Precision barbering, braids, locs, and professional styling at 14–16 Bridge Street, Walsall.</p>
      </div>

      <section className="principle-banner">
        <h2>The OGBE 369 Principle</h2>
        <div className="principle-grid">
          <div className="p-card">
            <h3>3 · Mindset</h3>
            <p>Focus · Discipline · Consistency</p>
          </div>
          <div className="p-card">
            <h3>6 · Services</h3>
            <p>Haircuts · Fades · Beard Grooming · Locs · Braids · Styling</p>
          </div>
          <div className="p-card">
            <h3>9 · Excellence</h3>
            <p>Quality · Style · Confidence · Satisfaction · Community · Legacy · Growth · Energy · Impact</p>
          </div>
        </div>
      </section>

      <div className="menu-columns">
        <section className="menu-column">
          <h2>Barbering &amp; Grooming</h2>
          <div className="service-list">
            {barberingServices.map((s, idx) => (
              <div key={idx} className="service-row">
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

        <section className="menu-column">
          <h2>Braids, Weaving &amp; Salon</h2>
          <div className="service-list">
            {salonServices.map((s, idx) => (
              <div key={idx} className="service-row">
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
