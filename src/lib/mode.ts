import type { AgeMode, Learner } from "./types";

export interface ModeConfig {
  autoSpeak: boolean;
  speakRussianPrompts: boolean;
  showStars: boolean;
  showXp: boolean;
  showStreak: boolean;
  celebrate: "big" | "medium" | "subtle";
  praise: string[];
}

export const MODE: Record<AgeMode, ModeConfig> = {
  kids: {
    autoSpeak: true, speakRussianPrompts: true, showStars: true, showXp: false, showStreak: false, celebrate: "big",
    praise: ["Молодец! 🌟", "Супер! 🎉", "Ура! ⭐", "Здорово! 🦄"],
  },
  teen: {
    autoSpeak: true, speakRussianPrompts: false, showStars: true, showXp: true, showStreak: true, celebrate: "medium",
    praise: ["Отлично! 🔥", "Так держать! 💪", "Верно! ⚡", "Круто! 🚀"],
  },
  adult: {
    autoSpeak: false, speakRussianPrompts: false, showStars: false, showXp: true, showStreak: true, celebrate: "subtle",
    praise: ["Верно", "Правильно", "Отлично"],
  },
};

export const mode = (l: Learner | null): ModeConfig => MODE[l?.ageMode ?? "adult"];

/** Teen/adult "player level" derived from XP. */
export function playerLevel(xp: number) {
  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const curBase = 50 * (level - 1) ** 2;
  const nextBase = 50 * level ** 2;
  return { level, progress: (xp - curBase) / (nextBase - curBase), toNext: nextBase - xp };
}

export const AVATARS = ["🦊", "🐼", "🐯", "🐸", "🦄", "🐙", "🦁", "🐧", "🐨", "🚀", "⚽", "🎧", "📚", "🌵", "☕", "🎨"];
