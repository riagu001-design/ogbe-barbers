import Link from "next/link";
import { getPackages } from "@/lib/customers";
import { pounds } from "@/lib/staff-types";
import { PERIODS, REFERRAL_POINTS } from "@/lib/package-types";

import { paymentsOn } from "@/lib/stripe";

export const dynamic = "force-dynamic";
export const metadata = { title: "Membership and rewards | OGBE Barbers & Salon", description: "Monthly membership packages and reward points at OGBE, Walsall.", alternates: { canonical: "/rewards" } };

export default async function RewardsPage() {
  const all = (await getPackages().catch(() => [])).filter((p) => p.visible);
  const plans = all.filter((p) => p.kind === "membership").sort((a, b) => b.pricePence - a.pricePence);
  const rewards = all.filter((p) => p.kind === "reward").sort((a, b) => a.points - b.points);
  const online = await paymentsOn();
  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">OGBE MEMBERS</span>
        <h1>Membership &amp; Rewards</h1>
        <p>Create a free account and earn 1 point for every £1 of a booking you make while signed in.</p>
      </div>
      <div className="actions"><Link href="/account" className="btn btn-primary">Create an account or sign in</Link></div>

      <section className="booking-group">
        <h2>Membership packages</h2>
        {!plans.length && <p>Our membership packages are coming soon. Ask in the salon.</p>}
        <div className="values-grid">
          {plans.map((p) => (
            <div className="value-card" key={p.id}>
              <h3>{p.name}</h3>
              <p className="package-price">{pounds(p.pricePence)} {PERIODS[p.period]}</p>
              <p className="package-details">{p.details}</p>
              <Link href="/account" className="btn btn-primary">{online ? "Join" : "Ask to join"}</Link>
            </div>
          ))}
        </div>
        {plans.length > 0 && <p className="hint">{online ? "Pay by card and your membership starts straight away. It renews automatically until you cancel in My account." : "You pay at the salon. Your membership starts once the salon confirms it."}</p>}
      </section>

      <section className="booking-group">
        <h2>Refer a friend</h2>
        <p>Share your invite link from <Link href="/account">My account</Link>. When your friend joins and has their first paid visit, booked online while signed in, you each get {REFERRAL_POINTS} bonus points.</p>
      </section>

      <section className="booking-group">
        <h2>Rewards</h2>
        {!rewards.length && <p>Our rewards are coming soon. Points you earn are saved to your account.</p>}
        <div className="values-grid">
          {rewards.map((p) => (
            <div className="value-card" key={p.id}>
              <h3>{p.name}</h3>
              <p className="package-price">{p.points} points</p>
              <p className="package-details">{p.details}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
