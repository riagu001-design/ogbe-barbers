"use client";

import PayPanel, { type PayStart } from "@/app/components/PayPanel";
import { useEffect, useState } from "react";
import { Face } from "@/app/components/QueueFields";
import { BOOKING_DEPOSIT_PENCE, ServiceItem } from "@/lib/deposit";
import { allServices } from "@/lib/services";
import { addDays, slotsFor, ukNow } from "@/lib/booking-types";

export default function BookingForm({ me, staff, online, test }: { online: boolean; test: boolean; me: { name: string; phone: string; email: string } | null; staff: { id: string; name: string; role: string; photo?: string }[] }) {
  const staffList: typeof staff = [{ id: "any", name: "Any Available Professional", role: "Whoever is free" }, ...staff];
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedServices, setSelectedServices] = useState<ServiceItem[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<string>("any");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [paymentOption, setPaymentOption] = useState<"deposit" | "full" | "salon">("deposit");
  const [customerName, setCustomerName] = useState<string>(me?.name ?? "");
  const [customerPhone, setCustomerPhone] = useState<string>(me?.phone ?? "");
  const [customerEmail, setCustomerEmail] = useState<string>(me?.email ?? "");
  const [reference, setReference] = useState("");
  const [sending, setSending] = useState(false);
  const [pay, setPay] = useState<PayStart | null>(null);
  const [error, setError] = useState("");
  const [taken, setTaken] = useState<string[]>([]);
  const [website, setWebsite] = useState("");
  const confirmed = Boolean(reference);

  // Preselect from /book?service=Name
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("service");
    const found = allServices.find((s) => s.name === q);
    if (found) setSelectedServices([found]);
    const who = new URLSearchParams(window.location.search).get("staff");
    if (who && staff.some((m) => m.id === who)) setSelectedStaff(who);
  }, []);

  // Keep each new step in view, especially on phones
  useEffect(() => {
    if (step > 1) document.querySelector(".booking-stepper")?.scrollIntoView();
  }, [step, confirmed]);

  const toggleService = (s: ServiceItem) => {
    if (selectedServices.some((item) => item.id === s.id)) {
      setSelectedServices(selectedServices.filter((item) => item.id !== s.id));
    } else {
      setSelectedServices([...selectedServices, s]);
    }
  };

  const totalDuration = selectedServices.reduce((acc, curr) => acc + curr.durationMin, 0);
  const totalBasePricePence = selectedServices.reduce((acc, curr) => acc + curr.basePricePence, 0);
  const totalDepositPence = BOOKING_DEPOSIT_PENCE;

  const availableSlots = slotsFor(selectedDate, totalDuration);

  useEffect(() => {
    setTaken([]);
    if (selectedDate) fetch(`/api/bookings?date=${selectedDate}&staff=${selectedStaff}&minutes=${totalDuration}`).then((r) => r.json()).then((d) => setTaken(d.taken ?? [])).catch(() => {});
  }, [selectedDate, selectedStaff, totalDuration, step]);

  // A choice made earlier may no longer fit after changing the date, person or services.
  const timeOk = availableSlots.includes(selectedTime) && !taken.includes(selectedTime);

  const submit = async () => {
    setSending(true);
    setError("");
    const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ services: selectedServices.map((s) => s.id), staffId: selectedStaff, date: selectedDate, time: selectedTime, payment: paymentOption, name: customerName, phone: customerPhone, email: customerEmail, website }) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setSending(false);
    if (data?.clientSecret) return setPay(data);
    if (data?.url) return window.location.assign(data.url);
    if (data?.reference) return setReference(data.reference);
    setError(data?.error ?? "Your request did not send. Please try again or call 07501 774197.");
  };

  return (
    <div className="booking-container">
      {pay && <PayPanel pay={pay} onClose={() => setPay(null)} />}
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
              <p className="hint">Select one or multiple services. {online ? "A £5 deposit holds your request." : "The deposit is £5 for each booking."}</p>
              <div className="services-selector-grid">
                {allServices.map((s) => {
                  const isChecked = selectedServices.some((item) => item.id === s.id);
                  return (
                    <button type="button" aria-pressed={isChecked}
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
                        <span className="duration-tag">{s.durationMin} mins</span>
                      </div>
                    </button>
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
                    <button type="button" aria-pressed={selectedStaff === st.id}
                      key={st.id}
                      onClick={() => setSelectedStaff(st.id)}
                      className={`staff-box ${selectedStaff === st.id ? "selected" : ""}`}
                    >
                      {st.id === "any" ? <span className="q-face" aria-hidden="true"><img src="/home/img/emblem.webp" alt="" /></span> : <Face who={st} />}
                      <h4>{st.name}</h4>
                      <p>{st.role}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="b-date">Select Date</label>
                <input
                  type="date"
                  id="b-date"
                  min={ukNow().date}
                  max={addDays(ukNow().date, 90)}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Select Time</label>
                <div className="slots-grid">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      disabled={taken.includes(slot)}
                      onClick={() => setSelectedTime(slot)}
                      className={`slot-btn ${selectedTime === slot ? "selected" : ""}`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                {!selectedDate && <p className="hint">Choose a date to see times.</p>}
                {selectedDate && !availableSlots.length && <p className="hint">No online times on that date for these services. Try another date or call 07501 774197.</p>}
              </div>

              <div className="step-actions dual">
                <button className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
                <button
                  disabled={!selectedDate || !timeOk}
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
              <p className="hint">{me ? "You are signed in, so this booking will earn reward points." : <><a href="/account">Sign in or create an account</a> first to earn reward points.</>}</p>
              <div className="booking-summary-box">
                <h3>Booking Summary</h3>
                <p><strong>Selected Services:</strong> {selectedServices.map((s) => s.name).join(", ")}</p>
                <p><strong>Estimated Total Duration:</strong> {totalDuration} minutes</p>
                <p><strong>{online ? "Deposit to pay now" : "Deposit"}:</strong> £{(totalDepositPence / 100).toFixed(2)}</p>
                <p><strong>Appointment Time:</strong> {selectedDate} at {selectedTime}</p>
              </div>

              <div className="contact-form-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="form-group">
                  <label>Telephone</label>
                  <input
                    type="tel"
                    required
                    placeholder="07…"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="form-group span-2">
                  <label>Email address</label>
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

              {online ? (
                <div className="booking-summary-box">
                  <h3>£5 deposit</h3>
                  <p>Pay it by card, handled securely by Stripe. You pay the rest in the salon. If the salon cannot take your booking, the deposit is refunded.</p>
                  {test && <p className="notice">Test mode: only you can see this, and no real money moves.</p>}
                </div>
              ) : <div className="form-group">
                <label>Payment Preference</label>
                <div className="payment-options-grid">
                  <button type="button" aria-pressed={paymentOption === "deposit"}
                    onClick={() => setPaymentOption("deposit")}
                    className={`pay-option ${paymentOption === "deposit" ? "selected" : ""}`}
                  >
                    <h4>Pay a deposit (£{(totalDepositPence / 100).toFixed(2)})</h4>
                    <p>The salon will tell you how to pay it.</p>
                  </button>
                  <button type="button" aria-pressed={paymentOption === "full"}
                    onClick={() => setPaymentOption("full")}
                    className={`pay-option ${paymentOption === "full" ? "selected" : ""}`}
                  >
                    <h4>Pay in full (£{(totalBasePricePence / 100).toFixed(2)})</h4>
                    <p>Starting price shown. The salon confirms the final figure.</p>
                  </button>
                  <button type="button" aria-pressed={paymentOption === "salon"}
                    onClick={() => setPaymentOption("salon")}
                    className={`pay-option ${paymentOption === "salon" ? "selected" : ""}`}
                  >
                    <h4>Pay at Salon (Cash / Card)</h4>
                    <p>Cash or card on the day.</p>
                  </button>
                </div>
              </div>}

              <div className="policy-agreement">
                <p>
                  <strong>Changes:</strong> call the salon on 07501 774197 to cancel or reschedule.
                </p>
              </div>

              <input type="checkbox" name="trap" checked={website !== ""} onChange={(e) => setWebsite(e.target.checked ? "yes" : "")} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
              <p className="hint">We keep these details to manage your booking. See our <a href="/privacy">Privacy Policy</a>.</p>
              {error && <p className="notice" role="alert">{error}</p>}
              <div className="step-actions dual">
                <button className="btn btn-outline" onClick={() => setStep(2)}>Back</button>
                <button
                  disabled={sending || !timeOk || !customerName || !customerPhone || !customerEmail}
                  className="btn btn-primary"
                  onClick={submit}
                >
                  {sending ? "Please wait…" : online ? "Pay £5 and send request" : "Send booking request"}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="booking-success-box">
          <h2>Request sent</h2>
          <p>Your reference is <strong>{reference}</strong>. Your appointment is not booked until the salon confirms it by phone or WhatsApp. Questions: 07501 774197.</p>
          <div className="ticket-details">
            <p><strong>Date and time:</strong> {selectedDate} at {selectedTime}</p>
            <p><strong>Services:</strong> {selectedServices.map((s) => s.name).join(", ")}</p>
            <p><strong>Name:</strong> {customerName}</p>
          </div>
          <div className="actions">
            <a className="btn btn-primary" target="_blank" rel="noopener noreferrer" href={`https://wa.me/447501774197?text=${encodeURIComponent(`Hello OGBE, I have sent booking request ${reference} for ${selectedDate} at ${selectedTime}.`)}`}>Message us on WhatsApp</a>
            <a className="btn" href="/">Back to home</a>
          </div>
        </div>
      )}
    </div>
  );
}
