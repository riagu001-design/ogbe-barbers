"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const main = [["/services", "Services"], ["/team", "Team"], ["/queue", "Queue"], ["/gallery", "Gallery"], ["/shop", "Shop"], ["/rewards", "Membership"], ["/contact", "Visit"]];
const side = [["/gift-cards", "Gift cards"], ["/account", "My account"], ["/staff", "Staff login"]];
const more = [["/about", "About"], ["/careers", "Careers"]];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  const item = ([h, l]: string[], c?: string) => (
    <Link key={h} href={h} className={c} aria-current={path === h ? "page" : undefined} onClick={() => setOpen(false)}>{l}</Link>
  );
  return (
    <>
      <header className="rd-header">
        {/* plain link: the homepage is a static file */}
        <a href="/" className="rd-logo" aria-label="OGBE Barbers and Salon home">
          <img src="/home/img/emblem.webp" alt="" width="455" height="457" />
          <img src="/home/img/word.webp" alt="OGBE Barbers & Salon" width="420" height="170" />
        </a>
        <nav className="rd-nav" aria-label="Main">{main.map((l) => item(l))}</nav>
        <div className="rd-acts">
          {side.map((l) => item(l, "d"))}
          <Link href="/book" className="btn btn-primary book">Book now</Link>
          <button className="rd-burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        </div>
      </header>
      <nav id="menu" className={`rd-menu ${open ? "open" : ""}`} aria-label="Mobile">{[...main, ...side, ...more].map((l) => item(l))}</nav>
      <div className="rd-bar">
        <a href="tel:07501774197">Call</a>
        <a href="https://wa.me/447501774197" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <Link href="/book" className="b">Book now</Link>
      </div>
    </>
  );
}
