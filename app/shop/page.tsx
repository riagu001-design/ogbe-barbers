"use client";

import { useState } from "react";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  category: string;
  pricePence: number;
  priceDisplay: string;
  desc: string;
  inStock: boolean;
}

const products: Product[] = [
  { id: "p1", name: "OGBE Gold Beard Elixir", category: "Beard Care", pricePence: 1800, priceDisplay: "£18.00", desc: "Enriched with argan and jojoba oil to nourish, soften and hydrate facial hair.", inStock: true },
  { id: "p2", name: "OGBE Edge & Braid Control Gel", category: "Styling", pricePence: 1200, priceDisplay: "£12.00", desc: "Maximum 24-hour hold without flaking. Ideal for knotless braids and sharp shape-ups.", inStock: true },
  { id: "p3", name: "Luxury Organic Loc Locking Mist", category: "Haircare", pricePence: 1500, priceDisplay: "£15.00", desc: "Rosewater, peppermint and tea tree mist for scalp hydration and loc freshness.", inStock: true },
  { id: "p4", name: "OGBE Signature Grooming Cape", category: "Merchandise", pricePence: 2500, priceDisplay: "£25.00", desc: "Black and metallic gold luxury barber cape with snap neck closure.", inStock: true },
  { id: "p5", name: "OGBE VIP Digital Gift Card (£50)", category: "Gift Cards", pricePence: 5000, priceDisplay: "£50.00", desc: "Redeemable against any haircut, dreadlock, braid or grooming service.", inStock: true },
  { id: "p6", name: "OGBE VIP Digital Gift Card (£100)", category: "Gift Cards", pricePence: 10000, priceDisplay: "£100.00", desc: "The ultimate grooming gift for friends, family, or celebrations.", inStock: true }
];

export default function ShopPage() {
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);

  const addToCart = (p: Product) => {
    const existing = cart.find(i => i.product.id === p.id);
    if (existing) {
      setCart(cart.map(i => i.product.id === p.id ? { ...i, qty: i.qty + 1 } : i));
    } else {
      setCart([...cart, { product: p, qty: 1 }]);
    }
  };

  const cartTotalPence = cart.reduce((sum, item) => sum + (item.product.pricePence * item.qty), 0);

  return (
    <div className="content-page-container">
      <div className="section-header">
        <span className="badge">OGBE E-COMMERCE</span>
        <h1>Grooming &amp; Haircare Essentials</h1>
        <p>Premium haircare products, beard oils, salon merchandise, and VIP gift cards.</p>
      </div>

      <div className="shop-layout">
        <div className="products-grid">
          {products.map((p) => (
            <div key={p.id} className="product-card">
              <div className={`product-visual ${p.category === "Gift Cards" ? "gift" : ""}`}><img src="/images/logo.jpeg" alt="" /><span>{p.category === "Gift Cards" ? p.priceDisplay : p.category}</span></div>
              <span className="p-cat">{p.category}</span>
              <h3>{p.name}</h3>
              <p className="p-desc">{p.desc}</p>
              <div className="product-footer">
                <span className="p-price">{p.priceDisplay}</span>
                <button className="btn btn-outline" onClick={() => addToCart(p)}>
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-sidebar">
          <h3>Your Basket</h3>
          {cart.length === 0 ? (
            <p className="empty-cart-msg">Your basket is currently empty.</p>
          ) : (
            <div className="cart-items">
              {cart.map((item, idx) => (
                <div key={idx} className="cart-row">
                  <div>
                    <strong>{item.product.name}</strong>
                    <br />
                    <small>Qty: {item.qty} × {item.product.priceDisplay}</small>
                  </div>
                  <span>£{((item.product.pricePence * item.qty) / 100).toFixed(2)}</span>
                </div>
              ))}
              <div className="cart-total-row">
                <span>Subtotal:</span>
                <strong>£{(cartTotalPence / 100).toFixed(2)}</strong>
              </div>
              <button
                className="btn btn-primary"
                style={{ width: "100%", marginTop: "1rem" }}
                onClick={() => alert("Proceeding to Stripe GBP Secure Checkout...")}
              >
                Checkout with Stripe (GBP)
              </button>
              <small style={{ display: "block", textAlign: "center", marginTop: "0.5rem", color: "#888" }}>
                In-store collection or UK Royal Mail delivery
              </small>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
