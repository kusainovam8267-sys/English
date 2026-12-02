"use client";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { mode } from "@/lib/mode";
import { speak } from "@/lib/speech";
import { SpeakButton } from "@/components/SpeakButton";
import {
  PLACEMENT_LENGTH, estimateLevel, nextDifficulty, pickQuestion, type PlacementAnswer, type PlacementQuestion,
} from "@/content/placement";
import { LEVEL_LABEL, type Level } from "@/lib/types";
import { Emoji } from "@/components/Emoji";
import { isEmojiOnly } from "@/lib/emoji";

const LEVEL_TEXT: Record<Level, string> = {
  preA1: "Начнём с самых первых слов и фраз.",
  A1: "Ты знаешь базовые слова — укрепим основу и добавим грамматику.",
  A2: "Уверенная база! Будем говорить о повседневной жизни и прошлом.",
  B1: "Отличный уровень — переходим к мнениям, планам и длинным текстам.",
};

export default function Placement() {
  const { ready, learner, setLevel } = useApp();
  const router = useRouter();
  const [phase, setPhase] = useState<"intro" | "test" | "result">("intro");
  const [difficulty, setDifficulty] = useState(2);
  const [used] = useState(() => new Set<string>());
  const [q, setQ] = useState<PlacementQuestion | null>(null);
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<Level | null>(null);
  const m = mode(learner);

  useEffect(() => {
    if (ready && !learner) router.replace("/");
  }, [ready, learner, router]);

  const startTest = () => {
    const first = pickQuestion(learner?.ageMode === "kids" ? 1 : 2, used);
    used.add(first.id);
    setDifficulty(first.difficulty);
    setQ(first);
    setPhase("test");
  };

  useEffect(() => {
    if (!q || phase !== "test") return;
    if (q.audio) speak(q.audio);
    else if (m.speakRussianPrompts) speak(q.promptRu, { lang: "ru-RU" });
  }, [q, phase, m.speakRussianPrompts]);

  const choose = (i: number) => {
    if (!q || picked !== null) return;
    setPicked(i);
    const correct = i === q.answer;
    const next = [...answers, { questionId: q.id, difficulty: q.difficulty, correct }];
    setAnswers(next);
    setTimeout(() => {
      setPicked(null);
      if (next.length >= PLACEMENT_LENGTH) {
        const level = estimateLevel(next);
        setResult(level);
        setPhase("result");
        return;
      }
      const d = nextDifficulty(difficulty, correct);
      const nq = pickQuestion(d, used);
      used.add(nq.id);
      setDifficulty(nq.difficulty);
      setQ(nq);
    }, 900);
  };

  const accept = (level: Level) => {
    setLevel(level);
    router.replace("/learn");
  };

  const progress = useMemo(() => (answers.length / PLACEMENT_LENGTH) * 100, [answers.length]);

  if (!ready || !learner) return null;

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 py-6">
      {phase === "intro" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-1 flex-col justify-center text-center">
          <div><Emoji e="🧭" size={96} /></div>
          <h1 className="mt-4 text-2xl font-bold">Определим твой уровень</h1>
          <p className="mt-2 muted">{PLACEMENT_LENGTH} коротких вопросов: картинки, аудио и грамматика. Вопросы подстраиваются под тебя — не переживай, если что-то сложно.</p>
          <div className="mt-8 grid gap-3">
            <button onClick={startTest} className="btn-primary w-full text-lg">Пройти тест</button>
            <button onClick={() => accept("preA1")} className="btn-ghost w-full">Я совсем с нуля</button>
          </div>
        </motion.div>
      )}

      {phase === "test" && q && (
        <>
          <div className="mb-6 h-2 overflow-hidden rounded-full" style={{ background: "var(--line)" }}>
            <motion.div className="h-full rounded-full" style={{ background: "var(--accent)" }} animate={{ width: `${progress}%` }} />
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={q.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="flex flex-1 flex-col">
              <p className="text-sm font-semibold muted">Вопрос {answers.length + 1} из {PLACEMENT_LENGTH}</p>
              <h2 className="mt-1 text-xl font-bold">{q.promptRu}</h2>
              <div className="my-8 flex flex-col items-center gap-4">
                {q.emoji && <Emoji e={q.emoji} size={150} />}
                {q.audio && <SpeakButton text={q.audio} size="lg" />}
                {q.text && <p className="card w-full p-4 text-center text-lg font-medium">{q.text}</p>}
              </div>
              <div className="grid gap-3">
                {q.options.map((opt, i) => {
                  const state = picked === null ? "" : i === q.answer ? "!border-green-500 !bg-green-500/15" : i === picked ? "!border-red-500 !bg-red-500/15" : "opacity-60";
                  return (
                    <button key={i} onClick={() => choose(i)} className={`card flex items-center justify-between p-4 text-left text-lg font-medium transition active:scale-[0.98] ${state}`}>
                      <span>{isEmojiOnly(opt) ? <Emoji e={opt} size={48} label="" /> : opt}</span>
                      {picked !== null && i === q.answer && <Check className="text-green-600" />}
                      {picked === i && i !== q.answer && <X className="text-red-600" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </>
      )}

      {phase === "result" && result && (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-1 flex-col justify-center text-center">
          <div><Emoji e="🎯" size={96} /></div>
          <p className="mt-4 muted">Твой уровень</p>
          <h1 className="text-3xl font-extrabold accent">{LEVEL_LABEL[result]}</h1>
          <p className="mt-3">{LEVEL_TEXT[result]}</p>
          <p className="mt-2 text-sm muted">Правильных ответов: {answers.filter((a) => a.correct).length} из {answers.length}</p>
          <button onClick={() => accept(result)} className="btn-primary mt-8 w-full text-lg">Начать обучение</button>
        </motion.div>
      )}
    </div>
  );
}
