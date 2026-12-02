/* eslint-disable @next/next/no-img-element */
import { Fragment } from "react";
import { EMOJI_RE, emojiSrc } from "@/lib/emoji";

/** A single emoji rendered as a cartoon Noto picture. `size` in px or any CSS length. */
export function Emoji({ e, size = "1.25em", className = "", label }: { e: string; size?: number | string; className?: string; label?: string }) {
  return (
    <img
      src={emojiSrc(e)}
      alt={label ?? e}
      aria-hidden={label ? undefined : true}
      draggable={false}
      loading="lazy"
      decoding="async"
      className={`inline-block shrink-0 select-none ${className}`}
      style={{ width: size, height: size, verticalAlign: "-0.22em" }}
    />
  );
}

/** Text where every emoji is swapped for its picture, sized to the font. */
export function EmojiText({ text, size = "1.2em" }: { text: string; size?: number | string }) {
  const parts: (string | { e: string })[] = [];
  let last = 0;
  for (const m of text.matchAll(EMOJI_RE)) {
    if (m.index! > last) parts.push(text.slice(last, m.index));
    parts.push({ e: m[0] });
    last = m.index! + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return (
    <>
      {parts.map((p, i) => (typeof p === "string" ? <Fragment key={i}>{p}</Fragment> : <Emoji key={i} e={p.e} size={size} />))}
    </>
  );
}
