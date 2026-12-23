"use client";

import { useState } from "react";
import Link from "next/link";

export default function AccountPage() {
  const [user] = useState({
    name: "Sample client",
    email: "name@example.com",
    phone: "07700 900000",
    points: 420,
    upcomingBookings: [
      { id: "BK-902", service: "Haircut & Beard", stylist: "Sample barber", date: "Friday, 25 Dec", time: "11:00 AM", depositPaid: "£5.00", status: "Confirmed" }
    ],
    pastBookings: [
      { id: "BK-841", service: "Adult Haircut Only", stylist: "Sample barber", date: "10 Dec 2026", time: "2:30 PM", status: "Completed" }
    ]
  });

  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">CLIENT PORTAL</span>
        <h1>My Account</h1>
        <p>Manage upcoming appointments, view loyalty rewards, and review your grooming history.</p>
      </div>

      <p className="notice">Sign-in is not set up yet. This page shows example details only.</p>

      <div className="metrics-grid">
        <div className="metric-box">
          <h4>Client Profile</h4>
          <div className="metric-val">{user.name}</div>
          <p className="metric-sub">{user.phone} · {user.email}</p>
        </div>
        <div className="metric-box">
          <h4>OGBE Points</h4>
          <div className="metric-val">{user.points} PTS</div>
          <p className="metric-sub">£21.00 credit available</p>
        </div>
        <div className="metric-box">
          <h4>Quick Rebook</h4>
          <div className="metric-val">Haircut &amp; Beard</div>
          <Link href="/book" className="metric-sub">
            Book Again Now &rarr;
          </Link>
        </div>
      </div>

      <div className="admin-card">
        <h2>Upcoming Appointments</h2>
        {user.upcomingBookings.map((b) => (
          <div key={b.id} className="booking-summary-box">
            <div>
              <h3>{b.service}</h3>
              <p>Professional: <strong>{b.stylist}</strong> · {b.date} at {b.time}</p>
              <p>Deposit Secured: <strong>{b.depositPaid}</strong> (Remaining balance settled at salon)</p>
            </div>
            <div className="actions">
              <button className="btn btn-outline" onClick={() => alert("Reschedule request opened.")}>
                Reschedule
              </button>
              <button className="btn btn-outline" onClick={() => alert("Call 07501 774197 to cancel.")}>
                Cancel
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-card">
        <h2>Past Appointments</h2>
        {user.pastBookings.map((p) => (
          <div key={p.id} className="statement-row">
            <span><strong>{p.service}</strong> with {p.stylist} ({p.date})</span>
            <span className="status-pill completed">{p.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
