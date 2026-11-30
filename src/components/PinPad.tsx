"use client";
import { Delete } from "lucide-react";
import { useEffect, useState } from "react";

export function PinPad({ onComplete, error, title }: { onComplete: (pin: string) => void; error?: string; title: string }) {
  const [pin, setPin] = useState("");
  useEffect(() => {
    if (pin.length === 4) {
      onComplete(pin);
      setPin("");
    }
  }, [pin, onComplete]);
  const press = (d: string) => setPin((p) => (p.length < 4 ? p + d : p));
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-lg font-semibold">{title}</p>
      <div className="flex gap-3">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-4 w-4 rounded-full border-2 ${i < pin.length ? "border-transparent" : ""}`} style={{ background: i < pin.length ? "var(--accent)" : "transparent", borderColor: "var(--accent)" }} />
        ))}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" onClick={() => press(d)} className="btn-ghost h-16 w-16 text-2xl">{d}</button>
        ))}
        <span />
        <button type="button" onClick={() => press("0")} className="btn-ghost h-16 w-16 text-2xl">0</button>
        <button type="button" aria-label="Стереть" onClick={() => setPin((p) => p.slice(0, -1))} className="btn-ghost h-16 w-16"><Delete /></button>
      </div>
    </div>
  );
}
