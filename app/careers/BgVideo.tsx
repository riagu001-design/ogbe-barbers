"use client";

import { useEffect, useRef } from "react";

// A small, silent copy of the salon video behind the careers page. Stays a still picture if the visitor prefers less motion.
export default function BgVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);
  return (
    <div className="bg-video" aria-hidden="true">
      <video ref={ref} src="/videos/careers-bg.mp4" poster="/videos/careers-bg.jpg" muted loop playsInline preload="none" tabIndex={-1} />
    </div>
  );
}
