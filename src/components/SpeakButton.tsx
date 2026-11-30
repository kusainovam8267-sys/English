"use client";
import { Snail, Volume2 } from "lucide-react";
import { useState } from "react";
import { speak } from "@/lib/speech";

export function SpeakButton({
  text, size = "md", withSlow = true, label,
}: { text: string; size?: "sm" | "md" | "lg"; withSlow?: boolean; label?: string }) {
  const [playing, setPlaying] = useState<"n" | "s" | null>(null);
  const play = async (slow: boolean) => {
    setPlaying(slow ? "s" : "n");
    await speak(text, { rate: slow ? 0.7 : 1 });
    setPlaying(null);
  };
  const dims = size === "lg" ? "h-20 w-20" : size === "sm" ? "h-9 w-9" : "h-12 w-12";
  const icon = size === "lg" ? 36 : size === "sm" ? 18 : 22;
  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        aria-label={label ?? "Прослушать"}
        onClick={() => play(false)}
        className={`btn-primary !p-0 ${dims} ${playing === "n" ? "animate-pulse" : ""}`}
      >
        <Volume2 size={icon} />
      </button>
      {withSlow && (
        <button
          type="button"
          aria-label="Медленно 0.7x"
          onClick={() => play(true)}
          className={`btn-ghost !px-3 ${size === "sm" ? "!py-1.5 text-xs" : "!py-2 text-sm"} ${playing === "s" ? "animate-pulse" : ""}`}
        >
          <Snail size={size === "sm" ? 14 : 18} /> 0.7x
        </button>
      )}
    </div>
  );
}
