import Link from "next/link";

export const metadata = { title: "Page not found | OGBE Barbers & Salon" };

export default function NotFound() {
  return (
    <div className="content-page-container">
      <div className="section-header">
        <h1>We cannot find that page</h1>
        <p>It may have moved. You can book, see our prices or go back to the home page.</p>
      </div>
      <div className="actions">
        <Link className="btn btn-primary" href="/book">Book an appointment</Link>
        <Link className="btn btn-outline" href="/services">See prices</Link>
        <a className="btn btn-outline" href="/">Home</a>
      </div>
    </div>
  );
}
