/** Keep in sync with scripts/build-emoji.mjs */
export const EMOJI_RE =
  /(?:[0-9#*]️?⃣)|(?:\p{Regional_Indicator}{2})|(?:\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*)/gu;

export const emojiKey = (e: string) =>
  [...e].filter((c) => c !== "️").map((c) => c.codePointAt(0)!.toString(16)).join("-");

export const emojiSrc = (e: string) => `/emoji/${emojiKey(e)}.svg`;

export const isEmojiOnly = (s: string) => s.replace(EMOJI_RE, "").trim() === "" && new RegExp(EMOJI_RE.source, "u").test(s);

export const stripEmoji = (s: string) => s.replace(EMOJI_RE, "").replace(/\s{2,}/g, " ").trim();
