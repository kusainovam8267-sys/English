/** Pure text utilities shared by client and server (no DOM, no Node APIs). */

const CONTRACTIONS: [RegExp, string][] = [
  [/\bi'm\b/g, "i am"], [/\byou're\b/g, "you are"], [/\bhe's\b/g, "he is"], [/\bshe's\b/g, "she is"],
  [/\bit's\b/g, "it is"], [/\bwe're\b/g, "we are"], [/\bthey're\b/g, "they are"], [/\bthat's\b/g, "that is"],
  [/\bwhat's\b/g, "what is"], [/\bname's\b/g, "name is"], [/\btime's\b/g, "time is"],
  [/\bdon't\b/g, "do not"], [/\bdoesn't\b/g, "does not"], [/\bisn't\b/g, "is not"], [/\baren't\b/g, "are not"],
  [/\bcan't\b/g, "cannot"], [/\bi've\b/g, "i have"], [/\bi'd\b/g, "i would"], [/\bgonna\b/g, "going to"],
];

export function normalize(s: string): string {
  let t = s.toLowerCase().replace(/[’`]/g, "'");
  for (const [re, rep] of CONTRACTIONS) t = t.replace(re, rep);
  return t.replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
}

export function words(s: string): string[] {
  return normalize(s).split(" ").filter(Boolean);
}

export function levenshtein<T>(a: T[] | string, b: T[] | string): number {
  const A = Array.from(a as ArrayLike<T>);
  const B = Array.from(b as ArrayLike<T>);
  const dp = Array.from({ length: B.length + 1 }, (_, j) => j);
  for (let i = 1; i <= A.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= B.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (A[i - 1] === B[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[B.length];
}

/** 0..1 similarity on characters of normalized strings. */
export function similarity(a: string, b: string): number {
  const x = normalize(a), y = normalize(b);
  if (!x && !y) return 1;
  return 1 - levenshtein(x, y) / Math.max(x.length, y.length);
}

export interface WordMatch {
  word: string;
  ok: boolean;
}

/**
 * Pronunciation score: for each target word, is there a close-enough word in
 * the transcript (allowing for STT spelling noise)? Returns per-word marks and
 * a 0..100 score.
 */
export function scorePronunciation(target: string, transcript: string): { score: number; marks: WordMatch[] } {
  const display = target.split(/\s+/).filter(Boolean);
  const heard = words(transcript);
  const used = new Set<number>();
  const marks = display.map((w) => {
    const nw = normalize(w);
    let ok = false;
    for (let i = 0; i < heard.length; i++) {
      if (used.has(i)) continue;
      const sim = 1 - levenshtein(nw, heard[i]) / Math.max(nw.length, heard[i].length, 1);
      if (sim >= 0.75) { ok = true; used.add(i); break; }
    }
    return { word: w, ok };
  });
  const score = Math.round((marks.filter((m) => m.ok).length / Math.max(marks.length, 1)) * 100);
  return { score, marks };
}

/** Rule-based check used as a fallback when no AI key is configured. */
export function ruleCheck(expected: string, accept: string[], answer: string) {
  const candidates = [expected, ...accept];
  const best = Math.max(...candidates.map((c) => similarity(c, answer)));
  const exact = candidates.some((c) => normalize(c) === normalize(answer));
  const closest = candidates.reduce((a, c) => (similarity(c, answer) > similarity(a, answer) ? c : a), expected);
  return { exact, best, closest };
}

export function shuffle<T>(arr: T[], seed?: number): T[] {
  const a = [...arr];
  let s = seed ?? Math.floor(Math.random() * 1e9);
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Split a sentence into tiles, keeping punctuation off the tiles. */
export function toTiles(sentence: string): string[] {
  return sentence.replace(/[.,!?]/g, "").split(/\s+/).filter(Boolean);
}
