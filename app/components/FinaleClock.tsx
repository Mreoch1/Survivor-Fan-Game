"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function FinaleClock({ revealAt, now, checking }: { revealAt: string; now: number; checking: boolean }) {
  const router = useRouter();
  const deadline = Date.parse(revealAt);
  const [time, setTime] = useState(now);
  const seconds = Math.max(0, Math.ceil((deadline - time) / 1000));
  const waiting = checking || seconds === 0;
  useEffect(() => {
    if (waiting) {
      if (!checking) router.refresh();
      const refresh = window.setInterval(() => {
        if (!document.hidden) router.refresh();
      }, 60000);
      return () => window.clearInterval(refresh);
    }
    const tick = window.setInterval(() => setTime(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [waiting, checking, router]);
  if (waiting) return <p className="finale-check" role="status">Final scores are being checked. This page updates automatically.</p>;
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return <div className="finale-clock" role="timer" aria-label="Time until the finale reveal">
    {["Days", "Hours", "Minutes", "Seconds"].map((unit, i) =>
      <div key={unit}><strong>{String(values[i]).padStart(2, "0")}</strong><span>{unit}</span></div>)}
  </div>;
}
