"use client";

import { useState } from "react";
import Link from "next/link";

const presetAmounts = [20, 35, 50, 75, 100, 150];

export default function GiftCardsPage() {
  const [selectedAmount, setSelectedAmount] = useState<number>(50);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [recipientName, setRecipientName] = useState<string>("");
  const [recipientEmail, setRecipientEmail] = useState<string>("");
  const [senderName, setSenderName] = useState<string>("");
  const [personalMessage, setPersonalMessage] = useState<string>("");
  const [deliveryDate, setDeliveryDate] = useState<string>("");
  const [isPurchased, setIsPurchased] = useState<boolean>(false);
  const [giftCardCode, setGiftCardCode] = useState<string>("");

  const finalAmount = customAmount ? parseFloat(customAmount) || 0 : selectedAmount;

  const handleSelectPreset = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const handleBuyCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (finalAmount <= 0 || !recipientName || !recipientEmail || !senderName) return;
    const generatedCode = `OGBE-GIFT-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setGiftCardCode(generatedCode);
    setIsPurchased(true);
  };

  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">OGBE DIGITAL VOUCHERS</span>
        <h1>Gift the Luxury Experience</h1>
        <p>Give the gift of confidence, culture, and precision grooming at 14–16 Bridge Street, Walsall.</p>
      </div>

      {!isPurchased ? (
        <div className="gift-card-layout">
          {/* Card Customisation Form */}
          <div className="gift-card-form-card">
            <h2>1. Choose Gift Card Value</h2>
            <p className="hint">Redeemable against any haircut, beard sculpt, braids, loc maintenance, or grooming products.</p>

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
              <label htmlFor="custom-amt">Or Enter Custom Amount (£)</label>
              <input
                type="number"
                id="custom-amt"
                min="10"
                max="500"
                placeholder="e.g. 60"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="input-field"
              />
            </div>

            <h2 style={{ marginTop: "2.5rem" }}>2. Recipient &amp; Delivery Details</h2>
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
                <label>Personal Message</label>
                <textarea
                  rows={3}
                  placeholder="Happy Birthday! Elevate your image at OGBE Barbers & Salon."
                  value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="full-width" style={{ marginTop: "1.5rem" }}>
                <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: "1rem" }}>
                  Pay £{finalAmount.toFixed(2)} with Stripe (GBP)
                </button>
                <small style={{ display: "block", textAlign: "center", marginTop: "0.8rem", color: "#888" }}>
                  Instant digital delivery via email with unique voucher code &amp; QR pass. Never expires.
                </small>
              </div>
            </form>
          </div>

          {/* Live Gift Card Preview */}
          <div className="gift-card-preview-card">
            <h3>Live Voucher Preview</h3>
            <div className="luxury-gift-pass">
              <div className="pass-top">
                <img src="/images/logo.jpeg" alt="OGBE Logo" className="pass-logo-img" />
                <span className="pass-tag">OFFICIAL DIGITAL VOUCHER</span>
              </div>
              <div className="pass-center">
                <span className="pass-for">GIFTED TO</span>
                <h4 className="pass-recipient">{recipientName || "Recipient Name"}</h4>
                {personalMessage && <p className="pass-message">"{personalMessage}"</p>}
              </div>
              <div className="pass-bottom">
                <div className="pass-amount">
                  <span>VALUE</span>
                  <strong>£{finalAmount.toFixed(2)}</strong>
                </div>
                <div className="pass-sender">
                  <span>FROM</span>
                  <p>{senderName || "Sender Name"}</p>
                </div>
              </div>
            </div>

            <div className="gift-perks-box">
              <h4>Voucher Highlights:</h4>
              <ul>
                <li>✓ Valid for all 38 barbering, braids, locs &amp; salon services</li>
                <li>✓ Redeemable online when booking or at reception desk</li>
                <li>✓ Compatible with Apple Wallet &amp; Google Pay</li>
                <li>✓ No expiration date or hidden maintenance fees</li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        /* Purchase Confirmation Voucher */
        <div className="booking-success-box" style={{ maxWidth: "700px", margin: "0 auto" }}>
          <div className="success-icon">✓</div>
          <h2>Gift Card Purchased &amp; Dispatched!</h2>
          <p>Thank you, <strong>{senderName}</strong>. Your luxury gift voucher has been generated and sent to <strong>{recipientEmail}</strong>.</p>
          
          <div className="voucher-display">
            <div className="voucher-code-box">
              <span>UNIQUE REDEMPTION CODE:</span>
              <strong className="voucher-code">{giftCardCode}</strong>
              <small>Present this code at reception or apply at online checkout.</small>
            </div>
            <div className="ticket-details" style={{ marginTop: "1.5rem" }}>
              <p><strong>Value:</strong> £{finalAmount.toFixed(2)}</p>
              <p><strong>Recipient:</strong> {recipientName} ({recipientEmail})</p>
              <p><strong>Salon:</strong> 14–16 Bridge Street, Walsall, WS1 1HP</p>
              <p><strong>Valid for:</strong> All haircutting, braiding, locs, beard &amp; salon services</p>
            </div>
          </div>

          <div style={{ marginTop: "2rem" }}>
            <Link href="/" className="btn btn-primary" style={{ marginRight: "1rem" }}>Return Home</Link>
            <button className="btn btn-outline" onClick={() => setIsPurchased(false)}>Buy Another Gift Card</button>
          </div>
        </div>
      )}
    </div>
  );
}
