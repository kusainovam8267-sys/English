import type { Level } from "@/lib/types";

export interface PlacementQuestion {
  id: string;
  /** 1 = very easy (Pre-A1) … 5 = B1+ */
  difficulty: 1 | 2 | 3 | 4 | 5;
  type: "picture" | "listen" | "grammar" | "reading";
  promptRu: string;
  emoji?: string;
  audio?: string;
  text?: string;
  options: string[];
  answer: number;
}

export const PLACEMENT: PlacementQuestion[] = [
  // difficulty 1
  { id: "p1", difficulty: 1, type: "picture", emoji: "🐱", promptRu: "Как это по-английски?", options: ["dog", "cat", "fish"], answer: 1 },
  { id: "p2", difficulty: 1, type: "picture", emoji: "🍎", promptRu: "Как это по-английски?", options: ["apple", "bread", "milk"], answer: 0 },
  { id: "p3", difficulty: 1, type: "listen", audio: "red", promptRu: "Какой цвет ты слышишь?", options: ["🔵", "🔴", "🟢"], answer: 1 },
  { id: "p4", difficulty: 1, type: "listen", audio: "three", promptRu: "Какое число ты слышишь?", options: ["2", "3", "8"], answer: 1 },
  // difficulty 2
  { id: "p5", difficulty: 2, type: "grammar", promptRu: "Выбери слово", text: "My name ___ Anna.", options: ["am", "is", "are"], answer: 1 },
  { id: "p6", difficulty: 2, type: "listen", audio: "I have a brother", promptRu: "Что ты слышишь?", options: ["У меня есть брат", "У меня есть сестра", "Это мой папа"], answer: 0 },
  { id: "p7", difficulty: 2, type: "grammar", promptRu: "Выбери слово", text: "They ___ my friends.", options: ["is", "am", "are"], answer: 2 },
  { id: "p8", difficulty: 2, type: "picture", emoji: "👨‍👩‍👧", promptRu: "Что это?", options: ["school", "family", "food"], answer: 1 },
  // difficulty 3
  { id: "p9", difficulty: 3, type: "grammar", promptRu: "Выбери правильный вариант", text: "She ___ to school every day.", options: ["go", "goes", "going"], answer: 1 },
  { id: "p10", difficulty: 3, type: "reading", promptRu: "Прочитай и ответь", text: "Tom gets up at 7. He has breakfast and goes to work by bus. When does Tom get up?", options: ["at 6", "at 7", "at 8"], answer: 1 },
  { id: "p11", difficulty: 3, type: "listen", audio: "Can I have a coffee, please?", promptRu: "Где это можно услышать?", options: ["в кафе", "в школе", "в больнице"], answer: 0 },
  { id: "p12", difficulty: 3, type: "grammar", promptRu: "Выбери правильный вариант", text: "I ___ like milk.", options: ["doesn't", "don't", "not"], answer: 1 },
  // difficulty 4
  { id: "p13", difficulty: 4, type: "grammar", promptRu: "Выбери правильный вариант", text: "Yesterday we ___ to the beach.", options: ["go", "went", "gone"], answer: 1 },
  { id: "p14", difficulty: 4, type: "reading", promptRu: "Прочитай и ответь", text: "Last weekend Maria visited her grandmother. They baked a cake and watched an old film. What did they bake?", options: ["bread", "a pie", "a cake"], answer: 2 },
  { id: "p15", difficulty: 4, type: "listen", audio: "The next train leaves from platform four", promptRu: "С какой платформы поезд?", options: ["2", "4", "5"], answer: 1 },
  { id: "p16", difficulty: 4, type: "grammar", promptRu: "Выбери правильный вариант", text: "There isn't ___ milk in the fridge.", options: ["some", "any", "many"], answer: 1 },
  // difficulty 5
  { id: "p17", difficulty: 5, type: "grammar", promptRu: "Выбери правильный вариант", text: "I've lived here ___ 2015.", options: ["for", "since", "from"], answer: 1 },
  { id: "p18", difficulty: 5, type: "grammar", promptRu: "Выбери правильный вариант", text: "If it rains tomorrow, we ___ at home.", options: ["stay", "will stay", "would stay"], answer: 1 },
  { id: "p19", difficulty: 5, type: "reading", promptRu: "Прочитай и ответь", text: "Although the hotel was expensive, we decided to stay there because it was close to the city centre. Why did they choose the hotel?", options: ["It was cheap", "It was close to the centre", "It had a pool"], answer: 1 },
  { id: "p20", difficulty: 5, type: "listen", audio: "I'm going to apply for a job abroad", promptRu: "Что собирается сделать человек?", options: ["переехать к родителям", "подать заявку на работу за границей", "купить билет"], answer: 1 },
];

export const PLACEMENT_LENGTH = 12;

export interface PlacementAnswer {
  questionId: string;
  difficulty: number;
  correct: boolean;
}

/** Adaptive step: correct → harder, wrong → easier. */
export function nextDifficulty(current: number, correct: boolean): number {
  return Math.max(1, Math.min(5, current + (correct ? 1 : -1)));
}

export function pickQuestion(difficulty: number, used: Set<string>): PlacementQuestion {
  const tryLevels = [difficulty, difficulty - 1, difficulty + 1, difficulty - 2, difficulty + 2, 1, 2, 3, 4, 5];
  for (const d of tryLevels) {
    const pool = PLACEMENT.filter((q) => q.difficulty === d && !used.has(q.id));
    if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
  }
  return PLACEMENT[0];
}

/**
 * Ability estimate: the mean difficulty of the questions the learner was
 * answering in the second half of the test (where the staircase has settled),
 * nudged up/down by accuracy there.
 */
export function estimateLevel(answers: PlacementAnswer[]): Level {
  if (!answers.length) return "preA1";
  const tail = answers.slice(Math.floor(answers.length / 2));
  const meanD = tail.reduce((s, a) => s + a.difficulty, 0) / tail.length;
  const acc = tail.filter((a) => a.correct).length / tail.length;
  const ability = meanD + (acc - 0.5);
  if (ability < 1.8) return "preA1";
  if (ability < 2.9) return "A1";
  if (ability < 4.0) return "A2";
  return "B1";
}
