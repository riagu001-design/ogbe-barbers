"use client";

import PayPanel, { type PayStart } from "@/app/components/PayPanel";
import { useEffect, useState } from "react";
import { Face } from "@/app/components/QueueFields";
import { BOOKING_DEPOSIT_PENCE, ServiceItem } from "@/lib/deposit";
import { allServices } from "@/lib/services";
import { addDays, isLate, LATE_EXTRA_PENCE, longDate, slotsFor, ukNow } from "@/lib/booking-types";

const TABS = ["Barbering", "Cornrows & weaving", "Braids & twists", "Men's styles", "Children", "Extras"];
const TAB_OF: Record<string, string> = {
  "Cornrows & Weaving": "Cornrows & weaving", "Braids & Twists": "Braids & twists", "Other Popular Styles": "Braids & twists",
  "Men's Hairstyles": "Men's styles", "Children's Hairstyles": "Children", "Additional Services": "Extras"
};
const tabOf = (s: ServiceItem) => (s.category.startsWith("Barbering") ? "Barbering" : TAB_OF[s.category.replace("Salon - ", "")] ?? "Extras");
const REMEMBER = "ogbe-booking-details";
const dayLabel = (date: string, i: number) => (i === 0 ? "Today" : i === 1 ? "Tomorrow" : new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }));

export default function BookingForm({ me, staff, online, test, booked }: { booked: Record<string, number>; online: boolean; test: boolean; me: { name: string; phone: string; email: string } | null; staff: { id: string; name: string; role: string; photo?: string }[] }) {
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
  const [taken, setTaken] = useState<string[] | null>(null); // null while checking
  const [tab, setTab] = useState(TABS[0]);
  const [autoDate, setAutoDate] = useState(true); // until the customer picks a day themselves
  const [remember, setRemember] = useState(true);
  const [website, setWebsite] = useState("");
  const confirmed = Boolean(reference);

  // Preselect from /book?service=Name
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("service");
    const found = allServices.find((s) => s.name === q);
    if (found) {
      setSelectedServices([found]);
      setTab(tabOf(found));
    }
    try {
      const saved = JSON.parse(localStorage.getItem(REMEMBER) ?? "null");
      if (saved && !me) {
        setCustomerName(String(saved.name ?? ""));
        setCustomerPhone(String(saved.phone ?? ""));
        setCustomerEmail(String(saved.email ?? ""));
      }
    } catch {}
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
  const totalBasePricePence = selectedServices.reduce((acc, curr) => acc + curr.basePricePence, isLate(selectedTime) ? LATE_EXTRA_PENCE : 0);
  const totalDepositPence = BOOKING_DEPOSIT_PENCE;

  const availableSlots = slotsFor(selectedDate, totalDuration);
  const days = Array.from({ length: 14 }, (_, i) => addDays(ukNow().date, i));
  const serviceList = allServices.filter((s) => tabOf(s) === tab).sort((a, b) => (booked[b.name] ?? 0) - (booked[a.name] ?? 0));
  const price = selectedServices.length ? `${selectedServices.some((s) => !/^£\d+$/.test(s.priceDisplay)) ? "from " : ""}£${totalBasePricePence / 100}` : "";
  const summary = `${selectedServices.map((s) => s.name).join(", ")} · ${price} · ${totalDuration} mins`;

  // Open on the first day that can fit the services, so times show straight away.
  const openTimes = () => {
    if (autoDate || !selectedDate) setSelectedDate(days.find((d) => slotsFor(d, totalDuration).length) ?? days[0]);
    setStep(2);
  };

  useEffect(() => {
    setTaken(null);
    if (!selectedDate || step < 2) return;
    let old = false;
    fetch(`/api/bookings?date=${selectedDate}&staff=${selectedStaff}&minutes=${totalDuration}`).then((r) => r.json()).then((d) => d.taken ?? []).catch(() => []).then((list: string[]) => {
      if (old) return;
      setTaken(list);
      // A fully booked day is skipped, unless the customer chose it.
      const next = days[days.indexOf(selectedDate) + 1];
      if (autoDate && step === 2 && next && slotsFor(selectedDate, totalDuration).every((t) => list.includes(t))) setSelectedDate(next);
    });
    return () => { old = true; };
  }, [selectedDate, selectedStaff, totalDuration, step]);

  const chooseDate = (date: string) => {
    setAutoDate(false);
    setSelectedDate(date);
  };

  // A choice made earlier may no longer fit after changing the date, person or services.
  const timeOk = availableSlots.includes(selectedTime) && taken !== null && !taken.includes(selectedTime);

  const submit = async () => {
    setSending(true);
    setError("");
    try {
      if (remember) localStorage.setItem(REMEMBER, JSON.stringify({ name: customerName, phone: customerPhone, email: customerEmail }));
      else localStorage.removeItem(REMEMBER);
    } catch {}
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
        <p>14–16 Bridge Street, Walsall, WS1 1HP · Mon–Sat 9am–8:30pm · Sun 10am–6:30pm · Late night Mon–Sat 9pm–12:30am by appointment</p>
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
              <p className="hint">Select one or multiple services. {online ? "A £5 deposit confirms your booking." : "The deposit is £5 for each booking."}</p>
              <div className="service-tabs" role="group" aria-label="Type of service">
                {TABS.map((t) => {
                  const picked = selectedServices.filter((s) => tabOf(s) === t).length;
                  return <button key={t} type="button" aria-pressed={tab === t} className={`service-tab ${tab === t ? "selected" : ""}`} onClick={() => setTab(t)}>{t}{picked ? ` (${picked})` : ""}</button>;
                })}
              </div>

              <div className="services-selector-grid">
                {serviceList.map((s) => {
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

              <div className="book-bar">
                <p aria-live="polite">{selectedServices.length ? summary : "Choose a service to continue."}</p>
                <button type="button" disabled={selectedServices.length === 0} className="btn btn-primary" onClick={openTimes}>Choose a time</button>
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
                <label>Choose a Day</label>
                <div className="day-strip">
                  {days.map((d, n) => <button key={d} type="button" aria-pressed={selectedDate === d} disabled={!slotsFor(d, totalDuration).length} className={`slot-btn day-btn ${selectedDate === d ? "selected" : ""}`} onClick={() => chooseDate(d)}>{dayLabel(d, n)}</button>)}
                </div>
                <label htmlFor="b-date" className="hint">Or pick a later date</label>
                <input
                  type="date"
                  id="b-date"
                  min={ukNow().date}
                  max={addDays(ukNow().date, 90)}
                  value={selectedDate}
                  onChange={(e) => chooseDate(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Select Time</label>
                {[false, true].map((late) => {
                  const group = availableSlots.filter((t) => isLate(t) === late);
                  return group.length > 0 && (
                    <div key={String(late)}>
                      {late && <p className="late-head"><strong>Late night, by appointment only</strong><br />Costs £{LATE_EXTRA_PENCE / 100} extra. The salon confirms these times.</p>}
                      <div className="slots-grid">
                        {group.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            disabled={taken === null || taken.includes(slot)}
                            onClick={() => setSelectedTime(slot)}
                            className={`slot-btn ${selectedTime === slot ? "selected" : ""}`}
                          >
                            {slot === "12:00 AM" ? "Midnight" : slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
                {!selectedDate && <p className="hint">Choose a date to see times.</p>}
                {selectedDate && !availableSlots.length && <p className="hint">No online times on that date for these services. Try another date or call 07501 774197.</p>}
              </div>

              <div className="book-bar">
                <p aria-live="polite">{summary}{timeOk ? ` · ${dayLabel(selectedDate, days.indexOf(selectedDate))} ${selectedTime}` : ""}</p>
                <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
                <button type="button" disabled={!selectedDate || !timeOk} className="btn btn-primary" onClick={() => setStep(3)}>Continue</button>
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
                <p><strong>Price:</strong> {price}{isLate(selectedTime) ? `, including £${LATE_EXTRA_PENCE / 100} late night extra` : ""}</p>
                <p><strong>Estimated Total Duration:</strong> {totalDuration} minutes</p>
                <p><strong>{online ? "Deposit to pay now" : "Deposit"}:</strong> £{(totalDepositPence / 100).toFixed(2)}</p>
                <p><strong>Appointment Time:</strong> {selectedDate && longDate(selectedDate)} at {selectedTime}</p>
              </div>

              <div className="contact-form-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    aria-label="Full name" autoComplete="name" placeholder="Your name"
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
                    aria-label="Telephone" autoComplete="tel" placeholder="07…"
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
                    aria-label="Email address" autoComplete="email" placeholder="name@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <label className="remember"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember my details on this phone</label>

              {online ? (
                <div className="booking-summary-box">
                  <h3>£5 deposit</h3>
                  <p>{isLate(selectedTime) ? "Pay it by card, handled securely by Stripe. Late night is by appointment, so the salon will contact you to confirm. If it cannot take you, the deposit is refunded." : "Pay it by card, handled securely by Stripe, and your booking is confirmed straight away. You pay the rest in the salon. If the time is taken while you pay, the salon will contact you, and if it cannot take you the deposit is refunded."}</p>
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
                  <strong>Changes:</strong> call the salon on 07501 774197 to cancel or reschedule. Cancel at least 24 hours before your appointment and your £5 deposit is refunded. With less notice, or if you do not turn up, it is not refunded.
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
                  {sending ? "Please wait…" : online ? "Pay £5 and book" : "Send booking request"}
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
            <p><strong>Date and time:</strong> {selectedDate && longDate(selectedDate)} at {selectedTime}</p>
            <p><strong>Services:</strong> {selectedServices.map((s) => s.name).join(", ")}</p>
            <p><strong>Name:</strong> {customerName}</p>
          </div>
          <div className="actions">
            <a className="btn btn-primary" target="_blank" rel="noopener noreferrer" href={`https://wa.me/447501774197?text=${encodeURIComponent(`Hello OGBE, I have sent booking request ${reference} for ${longDate(selectedDate)} at ${selectedTime}.`)}`}>Message us on WhatsApp</a>
            <a className="btn" href="/">Back to home</a>
          </div>
        </div>
      )}
    </div>
  );
}
