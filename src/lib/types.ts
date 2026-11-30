export type AgeMode = "kids" | "teen" | "adult";
export type Level = "preA1" | "A1" | "A2" | "B1";
export type Skill = "listening" | "reading" | "writing" | "speaking";

export const LEVELS: Level[] = ["preA1", "A1", "A2", "B1"];

export const LEVEL_LABEL: Record<Level, string> = {
  preA1: "Pre-A1 (Starter)",
  A1: "A1 (Beginner)",
  A2: "A2 (Elementary)",
  B1: "B1 (Intermediate)",
};

export const SKILL_LABEL: Record<Skill, { en: string; ru: string }> = {
  listening: { en: "Listening", ru: "Аудирование" },
  reading: { en: "Reading", ru: "Чтение" },
  writing: { en: "Writing", ru: "Письмо" },
  speaking: { en: "Speaking", ru: "Говорение" },
};

export interface ChoiceOption {
  label: string;
  emoji?: string;
}

/** Hear a word/phrase, pick the matching picture or translation. */
export interface ListenChoiceExercise {
  kind: "listen_choice";
  skill: "listening";
  audio: string;
  promptRu: string;
  options: ChoiceOption[];
  answer: number;
}

/** Hear a phrase, assemble it from word tiles. */
export interface ListenBuildExercise {
  kind: "listen_build";
  skill: "listening";
  audio: string;
  promptRu: string;
  distractors: string[];
}

export interface ReadingQuestion {
  q: string;
  qRu?: string;
  options: string[];
  answer: number;
}

/** Short text with tap-to-translate words, then comprehension questions. */
export interface ReadingExercise {
  kind: "reading";
  skill: "reading";
  title: string;
  /** Lines; "A: ..." / "B: ..." prefixes render as a dialogue. */
  lines: string[];
  questions: ReadingQuestion[];
}

/**
 * Translate / write a phrase. Rendered as tile builder for Pre-A1–A1
 * and as free typing (checked by /api/ai-check) for A2–B1.
 */
export interface WriteExercise {
  kind: "write";
  skill: "writing";
  promptRu: string;
  answer: string;
  accept?: string[];
  distractors?: string[];
  hintRu?: string;
}

/** Repeat a phrase into the microphone. */
export interface SpeakExercise {
  kind: "speak";
  skill: "speaking";
  phrase: string;
  ru: string;
}

export type Exercise =
  | ListenChoiceExercise
  | ListenBuildExercise
  | ReadingExercise
  | WriteExercise
  | SpeakExercise;

export interface VocabItem {
  en: string;
  ru: string;
  emoji: string;
}

export interface Lesson {
  id: string;
  title: string;
  titleRu: string;
  vocab: VocabItem[];
  exercises: Exercise[];
}

export interface Unit {
  id: string;
  order: number;
  level: Level;
  emoji: string;
  title: string;
  titleRu: string;
  color: string;
  lessons: Lesson[];
}

export interface DictEntry {
  word: string;
  ru: string;
  ipa?: string;
  addedAt: number;
}

export interface LessonResult {
  stars: number;
  score: number;
  completedAt: number;
}

export interface Learner {
  id: string;
  name: string;
  avatar: string;
  ageMode: AgeMode;
  level: Level | null;
  /** 4-digit PIN for kids profiles in a shared family account (stored hashed). */
  pinHash?: string;
  xp: number;
  stars: number;
  streak: number;
  lastActiveDay: string | null;
  completed: Record<string, LessonResult>;
  dictionary: DictEntry[];
  skillStats: Record<Skill, { correct: number; total: number }>;
  slowAudio: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface AiCheckRequest {
  task: string;
  expected: string;
  accept?: string[];
  answer: string;
  level?: Level;
}

export interface AiCheckResponse {
  correct: boolean;
  score: number;
  feedbackRu: string;
  corrected?: string;
  source: "ai" | "rules";
}
