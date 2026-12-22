"use client";

import { useState } from "react";
import Link from "next/link";
import { calculateDepositPence, ServiceItem } from "@/lib/deposit";

const allServices: ServiceItem[] = [
  // Barbering
  { id: "b1", category: "Barbering - Adult", name: "Haircut Only", priceDisplay: "£17", basePricePence: 1700, durationMin: 30 },
  { id: "b2", category: "Barbering - Adult", name: "Haircut & Beard", priceDisplay: "£20", basePricePence: 2000, durationMin: 45 },
  { id: "b3", category: "Barbering - Adult", name: "Beard Only", priceDisplay: "£10", basePricePence: 1000, durationMin: 20 },
  { id: "b4", category: "Barbering - Adult", name: "Shape Up", priceDisplay: "£10", basePricePence: 1000, durationMin: 20 },
  { id: "b5", category: "Barbering - Adult", name: "Shape Up & Beard", priceDisplay: "£12", basePricePence: 1200, durationMin: 25 },
  { id: "b6", category: "Barbering - Women", name: "Women's Haircut", priceDisplay: "£15", basePricePence: 1500, durationMin: 30 },
  { id: "b7", category: "Barbering - Senior", name: "Senior Citizens (65+)", priceDisplay: "£12", basePricePence: 1200, durationMin: 30 },
  { id: "b8", category: "Barbering - Youth", name: "Youth (0–13 / Shape Up)", priceDisplay: "£12", basePricePence: 1200, durationMin: 25 },
  { id: "b9", category: "Barbering - Youth", name: "Youth (14–18)", priceDisplay: "£15", basePricePence: 1500, durationMin: 30 },
  { id: "b10", category: "Barbering - Locs", name: "Dread Locs", priceDisplay: "£60 – £200", basePricePence: 6000, durationMin: 120 },
  { id: "b11", category: "Barbering - Treatments", name: "Haircut & Tints", priceDisplay: "£35 – £50", basePricePence: 3500, durationMin: 60 },
  { id: "b12", category: "Barbering - Treatments", name: "Haircut & Relaxing", priceDisplay: "£30", basePricePence: 3000, durationMin: 60 },
  { id: "b13", category: "Barbering - Treatments", name: "Haircut, Relaxing & Tinting", priceDisplay: "£60", basePricePence: 6000, durationMin: 90 },

  // Salon & Braids
  { id: "s1", category: "Salon - Cornrows", name: "Cornrows", priceDisplay: "£20", basePricePence: 2000, durationMin: 45 },
  { id: "s2", category: "Salon - Cornrows", name: "Didi", priceDisplay: "£20", basePricePence: 2000, durationMin: 45 },
  { id: "s3", category: "Salon - Cornrows", name: "Ghana Weaving", priceDisplay: "£50+", basePricePence: 5000, durationMin: 90 },
  { id: "s4", category: "Salon - Braids", name: "Box Braids", priceDisplay: "£60 – £100", basePricePence: 6000, durationMin: 180 },
  { id: "s5", category: "Salon - Braids", name: "Knotless Braids", priceDisplay: "£70 – £120", basePricePence: 7000, durationMin: 210 },
  { id: "s6", category: "Salon - Braids", name: "Boho Braids", priceDisplay: "£80 – £140", basePricePence: 8000, durationMin: 240 },
  { id: "s7", category: "Salon - Twists", name: "Twists", priceDisplay: "£50 – £90", basePricePence: 5000, durationMin: 150 },
  { id: "s8", category: "Salon - Twists", name: "Crochet Style", priceDisplay: "£40 – £70", basePricePence: 4000, durationMin: 120 },
  { id: "s9", category: "Salon - Men's Styles", name: "Men's Cornrows", priceDisplay: "£40+", basePricePence: 4000, durationMin: 60 },
  { id: "s10", category: "Salon - Men's Styles", name: "Men's Box Braids", priceDisplay: "£35 – £60", basePricePence: 3500, durationMin: 90 },
  { id: "s11", category: "Salon - Care", name: "Hair Wash & Blowdry", priceDisplay: "£25", basePricePence: 2500, durationMin: 30 }
];

const staffList = [
  { id: "any", name: "Any Available Professional", role: "Master Barber or Stylist" },
  { id: "st1", name: "Senior Master Barber", role: "Specialist in Skin Fades, Beards & Hot Towel" },
  { id: "st2", name: "Lead Braider & Loc Stylist", role: "Specialist in Knotless, Boho Braids & Loc Maintenance" }
];

export default function BookingPage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedServices, setSelectedServices] = useState<ServiceItem[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<string>("any");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [paymentOption, setPaymentOption] = useState<"deposit" | "full" | "salon">("deposit");
  const [customerName, setCustomerName] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [customerEmail, setCustomerEmail] = useState<string>("");
  const [confirmed, setConfirmed] = useState<boolean>(false);

  const toggleService = (s: ServiceItem) => {
    if (selectedServices.some((item) => item.id === s.id)) {
      setSelectedServices(selectedServices.filter((item) => item.id !== s.id));
    } else {
      setSelectedServices([...selectedServices, s]);
    }
  };

  const totalDuration = selectedServices.reduce((acc, curr) => acc + curr.durationMin, 0);
  const totalBasePricePence = selectedServices.reduce((acc, curr) => acc + curr.basePricePence, 0);
  const totalDepositPence = selectedServices.reduce((acc, curr) => acc + calculateDepositPence(curr), 0);

  const availableSlots = ["10:00 AM", "11:00 AM", "12:30 PM", "2:00 PM", "3:30 PM", "5:00 PM", "6:30 PM", "7:30 PM"];

  return (
    <div className="booking-container">
      <div className="section-header">
        <span className="badge">APPOINTMENT RESERVATION</span>
        <h1>Book Your Experience</h1>
        <p>14–16 Bridge Street, Walsall, WS1 1HP · Mon–Sat 9am–8:30pm · Sun 10am–6:30pm</p>
      </div>

      <div className="booking-stepper">
        <div className={`step-pill ${step >= 1 ? "active" : ""}`}>1. Select Services</div>
        <div className={`step-pill ${step >= 2 ? "active" : ""}`}>2. Professional &amp; Time</div>
        <div className={`step-pill ${step >= 3 ? "active" : ""}`}>3. Deposit &amp; Details</div>
        <div className={`step-pill ${step >= 4 ? "active" : ""}`}>4. Confirmation</div>
      </div>

      {!confirmed ? (
        <div className="booking-card">
          {step === 1 && (
            <div>
              <h2>Step 1: Choose Your Services</h2>
              <p className="hint">Select one or multiple services. Duration and required deposit calculate automatically.</p>
              <div className="services-selector-grid">
                {allServices.map((s) => {
                  const isChecked = selectedServices.some((item) => item.id === s.id);
                  const deposit = calculateDepositPence(s) / 100;
                  return (
                    <div
                      key={s.id}
                      onClick={() => toggleService(s)}
                      className={`select-box ${isChecked ? "selected" : ""}`}
                    >
                      <div className="s-header">
                        <span className="s-cat">{s.category}</span>
                        <h3>{s.name}</h3>
                      </div>
                      <div className="s-footer">
                        <span>Price: <strong>{s.priceDisplay}</strong></span>
                        <span>Deposit: <strong>£{deposit}</strong></span>
                        <span className="duration-tag">{s.durationMin} mins</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="step-actions">
                <button
                  disabled={selectedServices.length === 0}
                  className="btn btn-primary"
                  onClick={() => setStep(2)}
                >
                  Continue to Professional &amp; Time ({selectedServices.length} selected)
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2>Step 2: Choose Stylist &amp; Time Slot</h2>
              <div className="form-group">
                <label>Select Barber or Stylist</label>
                <div className="staff-grid">
                  {staffList.map((st) => (
                    <div
                      key={st.id}
                      onClick={() => setSelectedStaff(st.id)}
                      className={`staff-box ${selectedStaff === st.id ? "selected" : ""}`}
                    >
                      <h4>{st.name}</h4>
                      <p>{st.role}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group" style={{ marginTop: "1.5rem" }}>
                <label htmlFor="b-date">Select Date</label>
                <input
                  type="date"
                  id="b-date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group" style={{ marginTop: "1.5rem" }}>
                <label>Select Time</label>
                <div className="slots-grid">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`slot-btn ${selectedTime === slot ? "selected" : ""}`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="step-actions dual">
                <button className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
                <button
                  disabled={!selectedDate || !selectedTime}
                  className="btn btn-primary"
                  onClick={() => setStep(3)}
                >
                  Continue to Details
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2>Step 3: Contact &amp; Payment Method</h2>
              <div className="booking-summary-box">
                <h3>Booking Summary</h3>
                <p><strong>Selected Services:</strong> {selectedServices.map((s) => s.name).join(", ")}</p>
                <p><strong>Estimated Total Duration:</strong> {totalDuration} minutes</p>
                <p><strong>Tiered Deposit Required:</strong> £{(totalDepositPence / 100).toFixed(2)}</p>
                <p><strong>Appointment Time:</strong> {selectedDate} at {selectedTime}</p>
              </div>

              <div className="contact-form-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Richard Agu"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="form-group">
                  <label>Telephone (for SMS reminder)</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 07501 774197"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="form-group" style={{ gridColumn: "span 2" }}>
                  <label>Email Address (for confirmation)</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: "1.5rem" }}>
                <label>Payment Preference</label>
                <div className="payment-options-grid">
                  <div
                    onClick={() => setPaymentOption("deposit")}
                    className={`pay-option ${paymentOption === "deposit" ? "selected" : ""}`}
                  >
                    <h4>Pay Tiered Deposit Online (£{(totalDepositPence / 100).toFixed(2)})</h4>
                    <p>Secures your slot. Pay remaining balance at the salon.</p>
                  </div>
                  <div
                    onClick={() => setPaymentOption("full")}
                    className={`pay-option ${paymentOption === "full" ? "selected" : ""}`}
                  >
                    <h4>Pay Full Amount Online (£{(totalBasePricePence / 100).toFixed(2)})</h4>
                    <p>Seamless checkout. Walk out fresh without handling payment in salon.</p>
                  </div>
                  <div
                    onClick={() => setPaymentOption("salon")}
                    className={`pay-option ${paymentOption === "salon" ? "selected" : ""}`}
                  >
                    <h4>Pay at Salon (Cash / Card)</h4>
                    <p>Card pre-authorisation to secure booking without immediate charge.</p>
                  </div>
                </div>
              </div>

              <div className="policy-agreement">
                <p>
                  <strong>Cancellation Policy:</strong> Reschedule or cancel up to 24 hours prior to your appointment for a full refund or transfer. Cancellations made under 24 hours forfeit the deposit to protect stylist chair time.
                </p>
              </div>

              <div className="step-actions dual">
                <button className="btn btn-outline" onClick={() => setStep(2)}>Back</button>
                <button
                  disabled={!customerName || !customerPhone || !customerEmail}
                  className="btn btn-primary"
                  onClick={() => setConfirmed(true)}
                >
                  Confirm &amp; Reserve Appointment
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="booking-success-box">
          <div className="success-icon">✓</div>
          <h2>Appointment Reserved!</h2>
          <p>Thank you, <strong>{customerName}</strong>. Your appointment has been secured at OGBE Barbers &amp; Salon.</p>
          <div className="ticket-details">
            <p><strong>Salon:</strong> 14–16 Bridge Street, Walsall, WS1 1HP</p>
            <p><strong>Date &amp; Time:</strong> {selectedDate} at {selectedTime}</p>
            <p><strong>Services:</strong> {selectedServices.map((s) => s.name).join(", ")}</p>
            <p><strong>Payment Mode:</strong> {paymentOption.toUpperCase()}</p>
            <p><strong>Confirmation sent to:</strong> {customerEmail} &amp; {customerPhone}</p>
          </div>
          <div style={{ marginTop: "2rem" }}>
            <Link href="/" className="btn btn-primary">Return to Homepage</Link>
          </div>
        </div>
      )}
    </div>
  );
}
