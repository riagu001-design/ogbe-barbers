"use client";

import { useState } from "react";
import Link from "next/link";

const presetAmounts = [20, 35, 50, 75, 100, 150];

const numberToWords: Record<number, string> = {
  20: "TWENTY POUNDS",
  35: "THIRTY-FIVE POUNDS",
  50: "FIFTY POUNDS",
  75: "SEVENTY-FIVE POUNDS",
  100: "ONE HUNDRED POUNDS",
  150: "ONE HUNDRED & FIFTY POUNDS"
};

export default function GiftCardsPage() {
  const [selectedAmount, setSelectedAmount] = useState<number>(50);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [recipientName, setRecipientName] = useState<string>("");
  const [recipientEmail, setRecipientEmail] = useState<string>("");
  const [senderName, setSenderName] = useState<string>("");
  const [personalMessage, setPersonalMessage] = useState<string>("");
  const [deliveryDate, setDeliveryDate] = useState<string>("");
  const [isPurchased, setIsPurchased] = useState<boolean>(false);
  const [giftCardCode, setGiftCardCode] = useState<string>("OGBE50GIFT");

  const finalAmount = customAmount ? parseFloat(customAmount) || 0 : selectedAmount;
  const amountWords = numberToWords[finalAmount] || `${finalAmount} POUNDS STERLING`;

  const handleSelectPreset = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
    setGiftCardCode(`OGBE${amount}GIFT`);
  };

  const handleBuyCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (finalAmount <= 0 || !recipientName || !recipientEmail || !senderName) return;
    const generatedCode = `OGBE${Math.round(finalAmount)}GIFT-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    setGiftCardCode(generatedCode);
    setIsPurchased(true);
  };

  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">OGBE OFFICIAL VOUCHERS</span>
        <h1>Gift the Luxury Experience</h1>
        <p>Give the perfect gift of style, precision, and confidence at 14–16 Bridge Street, Walsall.</p>
      </div>

      {!isPurchased ? (
        <div className="gift-card-layout">
          {/* Card Customisation Form */}
          <div className="gift-card-form-card">
            <h2>1. Select Voucher Value</h2>
            <p className="hint">Valid across all 38 barbering, hair salon, braids, loc maintenance, and grooming services.</p>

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

            <div className="form-group" style={{ marginTop: "1rem" }}>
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
                  setGiftCardCode(`OGBE${e.target.value || "VIP"}GIFT`);
                }}
                className="input-field"
              />
            </div>

            <h2 style={{ marginTop: "2.5rem" }}>2. Recipient &amp; Delivery</h2>
            <form onSubmit={handleBuyCard} className="gift-form">
              <div className="form-group">
                <label>Recipient's Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Samuel Ade"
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
                  placeholder="recipient@example.com"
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
                  placeholder="e.g. Richard Agu"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Delivery Date (Optional)</label>
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group full-width">
                <label>Personal Message (Included with Voucher)</label>
                <textarea
                  rows={2}
                  placeholder="Happy Birthday! Enjoy your VIP cut and grooming session at OGBE."
                  value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="full-width" style={{ marginTop: "1.5rem" }}>
                <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: "1rem" }}>
                  Purchase £{finalAmount.toFixed(2)} Voucher via Stripe (GBP)
                </button>
                <small style={{ display: "block", textAlign: "center", marginTop: "0.8rem", color: "#888" }}>
                  Instant digital email dispatch with QR pass and unique redemption voucher code.
                </small>
              </div>
            </form>
          </div>

          {/* Live Official Gift Card Rendering matching physical design */}
          <div className="gift-card-preview-card">
            <h3>Official Voucher Preview</h3>

            <div className="official-voucher-card">
              {/* Card Header Tagline */}
              <div className="ov-tagline">
                <span>PRECISION.</span>
                <span>STYLE.</span>
                <span>CONFIDENCE.</span>
              </div>

              {/* Card Main Body */}
              <div className="ov-body">
                <div className="ov-left">
                  <div className="ov-brand-row">
                    <img src="/images/logo.jpeg" alt="OGBE Emblem" className="ov-emblem" />
                    <div>
                      <h2 className="ov-brand-title">OGBE</h2>
                      <span className="ov-brand-sub">BARBER &amp; SALON</span>
                    </div>
                  </div>

                  <div className="ov-headline-wrap">
                    <h1 className="ov-title">• GIFT CARD •</h1>
                    <p className="ov-subtitle">THE PERFECT GIFT OF STYLE &amp; CONFIDENCE</p>
                  </div>

                  <div className="ov-pillars">
                    <div className="ov-pillar">
                      <span className="ov-icon">👑</span>
                      <span>PREMIUM<br />SERVICE</span>
                    </div>
                    <div className="ov-pillar">
                      <span className="ov-icon">✂️</span>
                      <span>EXPERT<br />BARBERS</span>
                    </div>
                    <div className="ov-pillar">
                      <span className="ov-icon">💺</span>
                      <span>QUALITY<br />EXPERIENCE</span>
                    </div>
                    <div className="ov-pillar">
                      <span className="ov-icon">🧴</span>
                      <span>PREMIUM<br />PRODUCTS</span>
                    </div>
                  </div>
                </div>

                <div className="ov-right">
                  <div className="ov-gold-ribbon">
                    <span className="ribbon-bow">🎀</span>
                  </div>
                  <div className="ov-value-box">
                    <span className="val-label">GIFT VALUE</span>
                    <strong className="val-amount">£{Math.round(finalAmount)}</strong>
                    <span className="val-words">{amountWords}</span>
                  </div>

                  <div className="ov-code-badge">
                    <span className="code-label">CODE:</span>
                    <strong className="code-text">{giftCardCode}</strong>
                  </div>
                </div>
              </div>

              {/* Card Footer URL & Socials */}
              <div className="ov-footer">
                <span>📷 👤 🎵 @ogbebarber</span>
                <span>www.ogbebarbersalon.co.uk</span>
              </div>
            </div>

            <div className="gift-details-meta">
              <p><strong>Recipient:</strong> {recipientName || "Recipient Name"}</p>
              <p><strong>From:</strong> {senderName || "Sender Name"}</p>
              {personalMessage && <p className="meta-msg">"{personalMessage}"</p>}
            </div>
          </div>
        </div>
      ) : (
        /* Purchased Success Screen */
        <div className="booking-success-box" style={{ maxWidth: "700px", margin: "0 auto" }}>
          <div className="success-icon">✓</div>
          <h2>Gift Card Successfully Generated!</h2>
          <p>Thank you, <strong>{senderName}</strong>. Your luxury gift voucher has been sent to <strong>{recipientEmail}</strong>.</p>
          
          <div className="voucher-display">
            <div className="voucher-code-box">
              <span>OFFICIAL REDEMPTION CODE:</span>
              <strong className="voucher-code">{giftCardCode}</strong>
              <small>Present this voucher at 14–16 Bridge Street, Walsall or apply when booking online.</small>
            </div>
            <div className="ticket-details" style={{ marginTop: "1.5rem" }}>
              <p><strong>Value:</strong> £{finalAmount.toFixed(2)} ({amountWords})</p>
              <p><strong>Recipient:</strong> {recipientName} ({recipientEmail})</p>
              <p><strong>Valid For:</strong> Haircuts, Fades, Braids, Locs &amp; Grooming Products</p>
            </div>
          </div>

          <div style={{ marginTop: "2rem" }}>
            <Link href="/" className="btn btn-primary" style={{ marginRight: "1rem" }}>Return Home</Link>
            <button className="btn btn-outline" onClick={() => setIsPurchased(false)}>Buy Another Voucher</button>
          </div>
        </div>
      )}
    </div>
  );
}
