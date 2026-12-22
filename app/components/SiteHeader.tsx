"use client";
import Link from "next/link";
import { useState } from "react";

const links = [
  ["/about", "About"], ["/services", "Services & Pricing"], ["/team", "Our Team"], ["/gallery", "Gallery"],
  ["/shop", "Shop"], ["/rewards", "Rewards"], ["/careers", "Careers"], ["/contact", "Contact"], ["/account", "My Account"]
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="rd-header">
      <div className="rd-header-inner">
        <Link href="/" className="rd-logo" aria-label="OGBE Barbers and Salon Home" onClick={() => setOpen(false)}>
          <img src="/images/logo.jpeg" alt="OGBE Barbers & Salon" />
        </Link>
        <button className="rd-burger" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
        <nav className={`rd-nav ${open ? "open" : ""}`} aria-label="Main Navigation">
          {links.map(([h, l]) => (
            <Link key={h} href={h} onClick={() => setOpen(false)}>{l}</Link>
          ))}
          <Link href="/gift-cards" className="rd-gift" onClick={() => setOpen(false)}>Gift Cards</Link>
          <Link href="/book" className="rd-cta" onClick={() => setOpen(false)}>Book Now</Link>
        </nav>
      </div>
    </header>
  );
}
