import Link from "next/link";

export default function RewardsPage() {
  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">OGBE REWARDS</span>
        <h1>Loyalty &amp; Client Privileges</h1>
        <p>Earn points with every appointment, unlock exclusive discounts, and celebrate birthdays in style.</p>
      </div>

      <div className="rewards-card-preview">
        <div className="digital-pass">
          <div className="pass-header">
            <span className="pass-logo">OGBE VIP REWARDS</span>
            <span className="pass-status">TIER: GOLD PATRON</span>
          </div>
          <div className="pass-body">
            <h3>Richard Agu</h3>
            <p>Member ID: #OGBE-9421</p>
            <div className="pass-points">
              <span>Points Balance</span>
              <strong>420 PTS</strong>
            </div>
          </div>
          <div className="pass-footer">
            <span>Redeemable Value: £21.00</span>
            <span>14–16 Bridge St, Walsall</span>
          </div>
        </div>
      </div>

      <div className="values-grid" style={{ marginTop: "3rem" }}>
        <div className="value-card">
          <h3>Earn 10 Points per £1</h3>
          <p>Points automatically accrue on your account ledger after every completed haircut, braid or loc appointment.</p>
        </div>
        <div className="value-card">
          <h3>Birthday Celebration</h3>
          <p>Receive an exclusive 20% discount code during your birthday month to keep your image sharp for celebrations.</p>
        </div>
        <div className="value-card">
          <h3>Refer a Friend</h3>
          <p>Gift your friend £5 off their first service, and receive 100 bonus loyalty points when their appointment completes.</p>
        </div>
      </div>

      <div style={{ textAlign: "center", marginTop: "3rem" }}>
        <Link href="/book" className="btn btn-primary" style={{ marginRight: "1rem" }}>Book to Earn Points</Link>
        <Link href="/account" className="btn btn-outline">Check My Points</Link>
      </div>
    </div>
  );
}
