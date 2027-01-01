"use client";
import { useEffect, useRef, useState } from "react";
import { cardKey } from "@/lib/giftcard-types";
import { pounds } from "@/lib/staff-types";

export const noPay = { method: "", code: "", rest: "" };
export type PayValue = typeof noPay;

// How a job was paid. A gift card can be scanned or typed, and anything it does not cover is cash or card.
export default function PayFields({ value, set, className }: { value: PayValue; set: (v: PayValue) => void; className?: string }) {
  const pay = { method: value.method, code: value.code, rest: value.rest };
  const [scanning, setScanning] = useState(false);
  const [note, setNote] = useState("");
  const key = cardKey(pay.code);
  const gift = pay.method === "gift";

  useEffect(() => {
    setNote("");
    if (!gift || !key) return;
    let current = true;
    fetch("/api/gift-cards/balance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: key }) })
      .then((r) => r.json())
      .then((d) => current && setNote(d.error ?? `${pounds(d.balancePence)} left on this card`))
      .catch(() => {});
    return () => { current = false; };
  }, [gift, key]);

  return (
    <>
      <label className={className}><span className="label">Paid by</span>
        <select required className="input-field" value={pay.method} onChange={(e) => set({ ...noPay, method: e.target.value })}>
          <option value="">Choose</option><option value="cash">Cash</option><option value="card">Card</option><option value="gift">Gift card</option>
        </select>
      </label>
      {gift && (
        <div className="gift-pay">
          <div className="gift-pay-code">
            <input className="input-field" aria-label="Gift card code" placeholder="OGBE-XXXX-XXXX" required autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={200} value={pay.code} onChange={(e) => set({ ...pay, code: e.target.value })} />
            <button type="button" className="btn" onClick={() => setScanning(true)}>Scan card</button>
          </div>
          {note && <p className="notice" role="status">{note}</p>}
          <label><span className="label">If the card is not enough, rest paid by</span>
            <select className="input-field" value={pay.rest} onChange={(e) => set({ ...pay, rest: e.target.value })}>
              <option value="">Nothing more to pay</option><option value="cash">Cash</option><option value="card">Card</option>
            </select>
          </label>
        </div>
      )}
      {scanning && <Scanner close={() => setScanning(false)} found={(code) => { setScanning(false); set({ ...pay, code }); }} />}
    </>
  );
}

// Reads the card's QR code with the phone or computer camera. Nothing is photographed or saved.
function Scanner({ found, close }: { found: (code: string) => void; close: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let stream: MediaStream | undefined, timer: ReturnType<typeof setTimeout>, over = false;
    (async () => {
      try {
        const [{ default: jsQR }, camera] = await Promise.all([import("jsqr"), navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })]);
        stream = camera;
        const v = video.current;
        if (over || !v) return camera.getTracks().forEach((t) => t.stop());
        v.srcObject = camera;
        await v.play();
        const canvas = document.createElement("canvas"), paint = canvas.getContext("2d", { willReadFrequently: true })!;
        const look = () => {
          if (over) return;
          if (v.videoWidth) {
            canvas.width = v.videoWidth;
            canvas.height = v.videoHeight;
            paint.drawImage(v, 0, 0);
            const seen = jsQR(paint.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
            const key = seen ? cardKey(seen.data) : "";
            if (seen && key && /OGBE/i.test(seen.data)) return found(`OGBE-${key.slice(0, 4)}-${key.slice(4)}`);
            if (seen) setProblem("That is not an OGBE gift card.");
          }
          timer = setTimeout(look, 150);
        };
        look();
      } catch {
        setProblem("The camera could not open. Allow camera access, or type the code instead.");
      }
    })();
    return () => { over = true; clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, []);

  return (
    <div className="scanner" role="dialog" aria-modal="true" aria-label="Scan gift card">
      <p>Point the camera at the code on the gift card</p>
      <video ref={video} muted playsInline />
      {problem && <p className="notice" role="alert">{problem}</p>}
      <button type="button" className="btn btn-primary" onClick={close}>Close</button>
    </div>
  );
}
