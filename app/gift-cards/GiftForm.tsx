"use client";

import PayPanel, { type PayStart } from "@/app/components/PayPanel";
import { useState } from "react";

const presetAmounts = [20, 35, 50, 75, 100, 150];

export default function GiftForm({ online, test, byEmail }: { online: boolean; test: boolean; byEmail: boolean }) {
  const [busy, setBusy] = useState(false);
  const [pay, setPay] = useState<PayStart | null>(null);
  const [error, setError] = useState("");
  const [selectedAmount, setSelectedAmount] = useState<number>(50);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [recipientName, setRecipientName] = useState<string>("");
  const [recipientEmail, setRecipientEmail] = useState<string>("");
  const [senderName, setSenderName] = useState<string>("");
  const [personalMessage, setPersonalMessage] = useState<string>("");
  const [deliveryDate, setDeliveryDate] = useState<string>("");
  const finalAmount = customAmount ? parseFloat(customAmount) || 0 : selectedAmount;

  const handleSelectPreset = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const handleBuyCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (finalAmount < 10 || finalAmount > 500) return alert("Choose an amount from £10 to £500.");
    if (online) {
      setBusy(true);
      setError("");
      const res = await fetch("/api/gift-cards", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: finalAmount, to: recipientName, toEmail: recipientEmail, from: senderName, message: personalMessage }) }).catch(() => null);
      const data = await res?.json().catch(() => null);
      if (data?.url) return window.location.assign(data.url);
      setBusy(false);
      if (data?.clientSecret) return setPay(data);
      return setError(data?.error ?? "The payment page did not open. Please try again.");
    }
    const text = `Hello OGBE, I would like a £${finalAmount.toFixed(2)} gift card for ${recipientName} (${recipientEmail}) from ${senderName}.${deliveryDate ? ` Send on ${deliveryDate}.` : ""}${personalMessage ? ` Message: ${personalMessage}` : ""}`;
    window.open(`https://wa.me/447501774197?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <div className="content-page-container">
      {pay && <PayPanel pay={pay} onClose={() => setPay(null)} />}
      <div className="section-header">
        <span className="badge">OGBE OFFICIAL VOUCHERS</span>
        <h1>Gift the Luxury Experience</h1>
        <p>Give the perfect gift of style, precision, and confidence at 14–16 Bridge Street, Walsall.</p>
        <p><a href="#balance">Already have a card? Check your balance</a></p>
      </div>

        <div className="gift-card-layout">
          {/* Card Customisation Form */}
          <div className="gift-card-form-card">
            <h2>1. Select Voucher Value</h2>
            <p className="hint">For any haircut, braid, loc or grooming service.</p>

            <div className="preset-amounts-grid">
              {presetAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleSelectPreset(amt)}
                  className={`preset-btn ${selectedAmount === amt && !customAmount ? "selected" : ""}`}
                >
                  £{amt}
                </button>
              ))}
            </div>

            <div className="form-group">
              <label htmlFor="custom-amt">Or Custom Amount (£)</label>
              <input
                type="number"
                id="custom-amt"
                min="10"
                max="500"
                placeholder="e.g. 60"
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                }}
                className="input-field"
              />
            </div>

            <h2>2. Recipient &amp; Delivery</h2>
            <form onSubmit={handleBuyCard} className="gift-form">
              <div className="form-group">
                <label>Recipient's Full Name</label>
                <input
                  type="text"
                  required
                  aria-label="Recipient's full name" placeholder="e.g. Samuel Ade"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Recipient's Email Address</label>
                <input
                  type="email"
                  required
                  aria-label="Recipient's email address" placeholder="recipient@example.com"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Your Name (Sender)</label>
                <input
                  type="text"
                  required
                  aria-label="Your name" placeholder="Your name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="input-field"
                />
              </div>

              {!online && <div className="form-group">
                  <label>Delivery Date (Optional)</label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="input-field"
                  />
                </div>}

              <div className="form-group full-width">
                <label>Personal Message (Included with Voucher)</label>
                <textarea
                  rows={2}
                  aria-label="Personal message"
                  placeholder="Happy Birthday! Enjoy your VIP cut and grooming session at OGBE."
                  value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="full-width">
                {error && <p className="notice" role="alert">{error}</p>}
                <button type="submit" disabled={busy} className="btn btn-primary full-btn">{busy ? "Please wait…" : online ? `Pay £${finalAmount.toFixed(2)} by card` : `Request a £${finalAmount.toFixed(2)} gift card on WhatsApp`}</button>
                <p className="hint">{online ? byEmail ? "The e-gift card is emailed to them as soon as you pay, with a copy to you." : "You get a gift card code straight after paying, to send to the person it is for." : "The salon confirms payment and sends your card. Nothing is charged here."}</p>
                {test && <p className="notice">Test mode: only you can see this, and no real money moves.</p>}
              </div>
            </form>
          </div>

          <div className="gift-card-preview-card">
            <div className="voucher">
              <div className="voucher-face">
                <div className="voucher-brand">
                  <img src="/home/img/emblem.webp" alt="" width="455" height="457" />
                  <p><b>OGBE</b><span>Barbers &amp; Salon</span></p>
                </div>
                <p className="voucher-title">Gift Card</p>
                <strong>£{Math.round(finalAmount)}</strong>
                <p className="voucher-to">{recipientName ? `For ${recipientName}` : "For someone special"}</p>
              </div>
              <div className="voucher-arch">
                <img src="/images/gift-salon.jpg" alt="Inside the OGBE salon in Walsall, with gold mirrors and hexagon lights" width="602" height="940" />
              </div>
            </div>
            <div className="gift-details-meta">
              <p>To: {recipientName || "your recipient"}. From: {senderName || "you"}.</p>
              {personalMessage && <p>“{personalMessage}”</p>}
            </div>
          </div>
        </div>
    </div>
  );
}
