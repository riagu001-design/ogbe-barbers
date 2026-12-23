"use client";

import { useState } from "react";
import Link from "next/link";

interface BookingRecord {
  id: string;
  customerName: string;
  phone: string;
  service: string;
  stylist: string;
  time: string;
  grossPence: number;
  depositPence: number;
  status: "Confirmed" | "Walk-In" | "Completed" | "Cancelled";
}

const mockBookings: BookingRecord[] = [
  { id: "BK-101", customerName: "David Olatunji", phone: "07812 345678", service: "Haircut & Beard", stylist: "Barber 1", time: "10:00 AM", grossPence: 2000, depositPence: 500, status: "Confirmed" },
  { id: "BK-102", customerName: "Adeola Davies", phone: "07934 987654", service: "Knotless Braids", stylist: "Stylist 1", time: "11:00 AM", grossPence: 9500, depositPence: 2400, status: "Confirmed" },
  { id: "BK-103", customerName: "Jordan Smith (Walk-In)", phone: "07455 112233", service: "Skin Fade & Shape Up", stylist: "Barber 2", time: "11:30 AM", grossPence: 1700, depositPence: 0, status: "Walk-In" },
  { id: "BK-104", customerName: "Kofi Mensah", phone: "07700 900123", service: "Dread Loc Retwist", stylist: "Stylist 1", time: "2:00 PM", grossPence: 8000, depositPence: 2000, status: "Confirmed" },
  { id: "BK-105", customerName: "Tariq Edwards", phone: "07511 223344", service: "Haircut & Relaxing", stylist: "Barber 1", time: "4:00 PM", grossPence: 3000, depositPence: 1500, status: "Confirmed" }
];

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<BookingRecord[]>(mockBookings);
  const [activeTab, setActiveTab] = useState<"overview" | "appointments" | "walkins" | "commissions">("overview");

  const [walkInName, setWalkInName] = useState("");
  const [walkInService, setWalkInService] = useState("Haircut & Beard (£20)");
  const [walkInStylist, setWalkInStylist] = useState("Barber 1");

  const totalGrossPence = bookings.reduce((sum, b) => sum + b.grossPence, 0);
  const totalDepositsPence = bookings.reduce((sum, b) => sum + b.depositPence, 0);

  const handleAddWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName) return;
    const newRecord: BookingRecord = {
      id: `WI-${Date.now().toString().slice(-3)}`,
      customerName: `${walkInName} (Walk-In)`,
      phone: "In Salon",
      service: walkInService.split(" (")[0],
      stylist: walkInStylist,
      time: "Immediate",
      grossPence: walkInService.includes("£20") ? 2000 : 1700,
      depositPence: 0,
      status: "Walk-In"
    };
    setBookings([newRecord, ...bookings]);
    setWalkInName("");
    alert(`Walk-In registered for ${walkInName} assigned to ${walkInStylist}.`);
  };

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div>
          <span className="badge">OGBE MANAGEMENT PORTAL</span>
          <h1>Administration Dashboard</h1>
          <p>Real-time revenue tracking, appointment management, walk-ins &amp; commission engine.</p>
        </div>
        <div className="dash-actions">
          <Link className="btn btn-primary" href="/admin/team">Edit your barbers</Link>
          <button className="btn btn-outline" onClick={() => alert("Exporting financial ledger to CSV...")}>
            Export Financial Report (CSV)
          </button>
        </div>
      </div>

      <p className="notice">Demo with made-up data. Not connected to real bookings.</p>

      <div className="dash-nav">
        <button className={`dash-tab ${activeTab === "overview" ? "active" : ""}`} onClick={() => setActiveTab("overview")}>
          Overview &amp; Metrics
        </button>
        <button className={`dash-tab ${activeTab === "appointments" ? "active" : ""}`} onClick={() => setActiveTab("appointments")}>
          Appointments ({bookings.length})
        </button>
        <button className={`dash-tab ${activeTab === "walkins" ? "active" : ""}`} onClick={() => setActiveTab("walkins")}>
          Register Walk-In
        </button>
        <button className={`dash-tab ${activeTab === "commissions" ? "active" : ""}`} onClick={() => setActiveTab("commissions")}>
          Commission Engine (2/3 Split)
        </button>
      </div>

      {activeTab === "overview" && (
        <div className="metrics-grid">
          <div className="metric-box">
            <h4>Today's Gross Revenue</h4>
            <div className="metric-val">£{(totalGrossPence / 100).toFixed(2)}</div>
            <p className="metric-sub">5 active chair appointments</p>
          </div>
          <div className="metric-box">
            <h4>Online Deposits Held</h4>
            <div className="metric-val">£{(totalDepositsPence / 100).toFixed(2)}</div>
            <p className="metric-sub">Secured via Stripe GBP</p>
          </div>
          <div className="metric-box">
            <h4>Shop Net Revenue (1/3)</h4>
            <div className="metric-val">£{((totalGrossPence * 0.3333) / 100).toFixed(2)}</div>
            <p className="metric-sub">After fee allocations</p>
          </div>
          <div className="metric-box">
            <h4>Staff Payout Reserve (2/3)</h4>
            <div className="metric-val">£{((totalGrossPence * 0.6667) / 100).toFixed(2)}</div>
            <p className="metric-sub">Due for staff settlement</p>
          </div>
        </div>
      )}

      {activeTab === "walkins" && (
        <div className="admin-card">
          <h2>Register Reception Walk-In Customer</h2>
          <p className="hint">Instantly queue walk-ins without online deposit steps.</p>
          <form onSubmit={handleAddWalkIn} className="walkin-form">
            <div className="form-group">
              <label>Client Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Samuel Ade"
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="form-group">
              <label>Service Requested</label>
              <select className="input-field" value={walkInService} onChange={(e) => setWalkInService(e.target.value)}>
                <option>Haircut &amp; Beard (£20)</option>
                <option>Haircut Only (£17)</option>
                <option>Shape Up (£10)</option>
                <option>Hair Wash &amp; Blowdry (£25)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Assign to Barber/Stylist</label>
              <select className="input-field" value={walkInStylist} onChange={(e) => setWalkInStylist(e.target.value)}>
                <option>Barber 1</option>
                <option>Barber 2</option>
                <option>Stylist 1</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-end" }}>
              Confirm Walk-In to Chair
            </button>
          </form>
        </div>
      )}

      {(activeTab === "appointments" || activeTab === "overview") && (
        <div className="admin-card" style={{ marginTop: "2rem" }}>
          <h2>Live Appointments &amp; Walk-In Ledger</h2>
          <div className="table-responsive">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Professional</th>
                  <th>Slot</th>
                  <th>Gross Fee</th>
                  <th>Deposit Paid</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td><code>{b.id}</code></td>
                    <td><strong>{b.customerName}</strong><br /><small>{b.phone}</small></td>
                    <td>{b.service}</td>
                    <td>{b.stylist}</td>
                    <td>{b.time}</td>
                    <td><strong>£{(b.grossPence / 100).toFixed(2)}</strong></td>
                    <td>£{(b.depositPence / 100).toFixed(2)}</td>
                    <td><span className={`status-pill ${b.status.toLowerCase()}`}>{b.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "commissions" && (
        <div className="admin-card">
          <h2>Staff Commission Settlements (Configured Two-Thirds Split)</h2>
          <p className="hint">Formula: Net Payout = (Gross - 1.75% Card Processing) × 66.67%</p>
          <div className="table-responsive">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Role</th>
                  <th>Commission Rule</th>
                  <th>Assigned Jobs</th>
                  <th>Gross Generated</th>
                  <th>Est. Staff Payout</th>
                  <th>Shop Retained (1/3)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Barber 1</strong></td>
                  <td>Founder &amp; Lead Barber</td>
                  <td>Shop Lead Allocation</td>
                  <td>2</td>
                  <td>£50.00</td>
                  <td>£32.75</td>
                  <td>£16.38</td>
                </tr>
                <tr>
                  <td><strong>Barber 2</strong></td>
                  <td>Senior Barber</td>
                  <td>66.67% (2/3 Split)</td>
                  <td>1</td>
                  <td>£17.00</td>
                  <td>£11.13</td>
                  <td>£5.57</td>
                </tr>
                <tr>
                  <td><strong>Stylist 1</strong></td>
                  <td>Lead Braider &amp; Locs</td>
                  <td>66.67% (2/3 Split)</td>
                  <td>2</td>
                  <td>£175.00</td>
                  <td>£114.63</td>
                  <td>£57.31</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
