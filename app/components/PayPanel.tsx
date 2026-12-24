"use client";

import { useEffect, useRef, useState } from "react";

export type PayStart = { clientSecret?: string; publishableKey?: string; url?: string };

// Stripe's own card form, shown on our page. Card details go straight to Stripe and never reach this site.
function loadStripe(): Promise<any> {
  const w = window as any;
  if (w.Stripe) return Promise.resolve(w.Stripe);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.stripe.com/dahlia/stripe.js";
    script.onload = () => resolve(w.Stripe);
    script.onerror = () => {
      script.remove();
      reject(new Error("Stripe.js did not load"));
    };
    document.head.appendChild(script);
  });
}

export default function PayPanel({ pay, onClose }: { pay: PayStart; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let closed = false, form: any;
    (async () => {
      const Stripe = await loadStripe();
      const made = await Stripe(pay.publishableKey).createEmbeddedCheckoutPage({ fetchClientSecret: async () => pay.clientSecret });
      if (closed) return made.destroy();
      form = made;
      form.mount(box.current);
      setState("ready");
    })().catch((e) => {
      console.error(e);
      if (!closed) setState("failed");
    });
    const scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      closed = true;
      form?.destroy();
      document.body.style.overflow = scroll;
    };
  }, [pay]);

  return (
    <div className="pay-overlay" role="dialog" aria-modal="true" aria-label="Card payment">
      <div className="pay-panel">
        <div className="pay-head">
          <h2>Secure payment</h2>
          <button type="button" className="btn" onClick={onClose}>Close</button>
        </div>
        {state === "loading" && <p className="pay-note">Loading the payment form…</p>}
        {state === "failed" && <p className="pay-note" role="alert">The payment form did not load. Nothing has been charged. Close this and try again, or call 07501 774197.</p>}
        <div ref={box} />
      </div>
    </div>
  );
}
