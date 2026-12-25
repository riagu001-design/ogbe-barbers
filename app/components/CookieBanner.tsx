"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => { if (!localStorage.getItem("ogbe-cookie-choice")) setShow(true); }, []);
  const choose = (v: string) => { localStorage.setItem("ogbe-cookie-choice", v); setShow(false); };
  if (!show) return null;
  return (
    <div className="rd-cookie" role="dialog" aria-label="Cookies">
      <p>We use only essential cookies to run the site. See our <Link href="/privacy">Privacy Policy</Link>.</p>
      <div>
        <button className="btn btn-primary" onClick={() => choose("essential")}>OK</button>
      </div>
    </div>
  );
}
