"use client";

import { useState } from "react";

export default function StaffDashboard() {
  const [stylist] = useState({
    name: "Sample barber",
    role: "Senior Barber & Grooming Specialist",
    split: "66.67% Barber / 33.33% Shop"
  });

  const [schedule, setSchedule] = useState([
    { id: "ST-1", time: "10:00 AM", client: "Marcus Brown", service: "Adult Haircut & Beard", price: "£20.00", status: "Completed" },
    { id: "ST-2", time: "11:30 AM", client: "Jordan Smith (Walk-In)", service: "Skin Fade & Shape Up", price: "£17.00", status: "In Chair" },
    { id: "ST-3", time: "2:00 PM", client: "Nathan Cole", service: "Adult Haircut Only", price: "£17.00", status: "Upcoming" },
    { id: "ST-4", time: "4:30 PM", client: "Christian Bailey", service: "Shape Up & Beard", price: "£12.00", status: "Upcoming" }
  ]);

  const totalGross = 66.00;
  const cardFee = totalGross * 0.0175;
  const netCommissionable = totalGross - cardFee;
  const staffEarnings = netCommissionable * 0.6667;

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div>
          <span className="badge">OGBE STAFF PORTAL</span>
          <h1>Welcome, {stylist.name}</h1>
          <p>{stylist.role} · Strictly Private &amp; Isolated Financials</p>
        </div>
        <div className="staff-status-badge">
          <span>Active Chair: Station #2</span>
        </div>
      </div>

      <p className="notice">Demo with made-up data. Not connected to real bookings or protected by sign-in.</p>

      <div className="metrics-grid">
        <div className="metric-box">
          <h4>Today's Appointments</h4>
          <div className="metric-val">{schedule.length}</div>
          <p className="metric-sub">1 Completed · 1 Active · 2 Upcoming</p>
        </div>
        <div className="metric-box">
          <h4>Your Net Payout Today</h4>
          <div className="metric-val">£{staffEarnings.toFixed(2)}</div>
          <p className="metric-sub">Two-thirds revenue split (66.67%)</p>
        </div>
        <div className="metric-box">
          <h4>Commission Structure</h4>
          <div className="metric-val" style={{ fontSize: "1.4rem", color: "var(--gold)" }}>2/3 Payout</div>
          <p className="metric-sub">Deductions: 1.75% card fee only</p>
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: "2rem" }}>
        <h2>Today's Client Schedule</h2>
        <div className="table-responsive">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Client</th>
                <th>Service</th>
                <th>Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.time}</strong></td>
                  <td>{item.client}</td>
                  <td>{item.service}</td>
                  <td>{item.price}</td>
                  <td><span className={`status-pill ${item.status.toLowerCase().replace(" ", "-")}`}>{item.status}</span></td>
                  <td>
                    {item.status === "In Chair" ? (
                      <button
                        className="btn btn-primary"
                        style={{ padding: "0.3rem 0.8rem", fontSize: "0.8rem" }}
                        onClick={() => alert(`Service marked complete for ${item.client}. Commission logged.`)}
                      >
                        Complete Service
                      </button>
                    ) : (
                      <span style={{ color: "#777", fontSize: "0.85rem" }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: "2rem" }}>
        <h2>Weekly Statement Summary</h2>
        <p className="hint">Payouts settle every Monday to your registered UK bank account.</p>
        <div className="statement-row">
          <span>Weekly Gross Generated:</span>
          <strong>£482.00</strong>
        </div>
        <div className="statement-row">
          <span>Processing Deductions (1.75%):</span>
          <span>-£8.44</span>
        </div>
        <div className="statement-row highlight">
          <span>Total Net Barber Earnings (66.67%):</span>
          <strong>£315.72</strong>
        </div>
      </div>
    </div>
  );
}
