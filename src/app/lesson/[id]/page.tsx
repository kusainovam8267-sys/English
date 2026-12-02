"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Star, X, Zap } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { findLesson } from "@/content/course";
import { useApp } from "@/lib/store";
import { isUnlocked } from "@/lib/progress";
import { mode } from "@/lib/mode";
import { sfx } from "@/lib/sfx";
import { speak, stopSpeaking } from "@/lib/speech";
import { SpeakButton } from "@/components/SpeakButton";
import { ListenBuild, ListenChoice, Reading, Speak, Write, type Verdict } from "@/components/exercises";
import { SKILL_LABEL, type Exercise, type Skill, type VocabItem } from "@/lib/types";
import { Emoji, EmojiText } from "@/components/Emoji";

type Step = { type: "vocab"; items: VocabItem[] } | { type: "ex"; ex: Exercise; qIndex: number };

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { ready, learner, recordLesson, addWord } = useApp();
  const found = findLesson(id);

  const steps = useMemo<Step[]>(() => {
    if (!found) return [];
    const s: Step[] = [{ type: "vocab", items: found.lesson.vocab }];
    for (const ex of found.lesson.exercises) {
      if (ex.kind === "reading") ex.questions.forEach((_, qIndex) => s.push({ type: "ex", ex, qIndex }));
      else s.push({ type: "ex", ex, qIndex: 0 });
    }
    return s;
  }, [found]);

  const [i, setI] = useState(0);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [results, setResults] = useState<{ skill: Skill; correct: boolean; counts: boolean }[]>([]);
  const [summary, setSummary] = useState<{ stars: number; xpGained: number; streak: number; correct: number; total: number } | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!learner) router.replace("/");
    else if (!found || !isUnlocked(learner, id)) router.replace("/learn");
  }, [ready, learner, found, id, router]);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [i]);

  const m = mode(learner);

  const onSubmit = useCallback(
    (v: Verdict) => {
      const step = steps[i];
      if (step.type !== "ex" || verdict) return;
      setVerdict(v);
      setResults((r) => [...r, { skill: step.ex.skill, correct: v.correct, counts: v.counts !== false }]);
      if (v.correct) {
        sfx.correct();
        if (m.speakRussianPrompts) speak(m.praise[Math.floor(Math.random() * m.praise.length)].replace(/[^\p{L}\s!]/gu, ""), { lang: "ru-RU" });
      } else sfx.wrong();
    },
    [steps, i, verdict, m],
  );

  const next = () => {
    stopSpeaking();
    setVerdict(null);
    if (i + 1 < steps.length) return setI(i + 1);
    const counted = results.filter((r) => r.counts);
    const perSkill: Partial<Record<Skill, { correct: number; total: number }>> = {};
    for (const r of counted) {
      const cur = perSkill[r.skill] ?? { correct: 0, total: 0 };
      perSkill[r.skill] = { correct: cur.correct + (r.correct ? 1 : 0), total: cur.total + 1 };
    }
    // Uncounted steps (no mic) count as correct for the score so learners aren't penalised.
    const correct = results.filter((r) => r.correct).length;
    const out = recordLesson({ lessonId: id, correct, total: results.length, perSkill });
    found?.lesson.vocab.forEach((v) => addWord({ word: v.en, ru: v.ru }));
    sfx.finish();
    setSummary({ ...out, correct, total: results.length });
  };

  if (!ready || !learner || !found) return null;

  if (summary) return <Finish summary={summary} kids={learner.ageMode === "kids"} showXp={m.showXp} showStars={m.showStars} />;

  const step = steps[i];
  const progress = (i / steps.length) * 100;
  const praise = m.praise[(i * 7) % m.praise.length];

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 pt-4">
      <div className="flex items-center gap-3">
        <Link href="/learn" aria-label="Выйти из урока" className="muted"><X size={26} /></Link>
        <div className="h-3 flex-1 overflow-hidden rounded-full" style={{ background: "var(--line)" }}>
          <motion.div className="h-full rounded-full" style={{ background: "var(--accent)" }} animate={{ width: `${progress}%` }} />
        </div>
        {step.type === "ex" && learner.ageMode !== "kids" && (
          <span className="text-xs font-semibold uppercase muted">{SKILL_LABEL[step.ex.skill].en}</span>
        )}
      </div>

      <div className="flex-1 pb-48 pt-6">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.2 }}>
            {step.type === "vocab" ? (
              <VocabIntro items={step.items} title={found.lesson.titleRu} autoSpeak={m.autoSpeak} onDone={next} />
            ) : step.ex.kind === "listen_choice" ? (
              <ListenChoice ex={step.ex} learner={learner} locked={!!verdict} onSubmit={onSubmit} />
            ) : step.ex.kind === "listen_build" ? (
              <ListenBuild ex={step.ex} learner={learner} locked={!!verdict} onSubmit={onSubmit} />
            ) : step.ex.kind === "reading" ? (
              <Reading ex={step.ex} qIndex={step.qIndex} learner={learner} locked={!!verdict} onSubmit={onSubmit} />
            ) : step.ex.kind === "write" ? (
              <Write ex={step.ex} learner={learner} locked={!!verdict} onSubmit={onSubmit} />
            ) : (
              <Speak ex={step.ex} learner={learner} locked={!!verdict} onSubmit={onSubmit} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {verdict && (
          <motion.div
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className={`fixed inset-x-0 bottom-0 z-30 border-t-2 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 ${verdict.correct ? "border-green-500" : "border-red-500"}`}
            style={{ background: verdict.correct ? "color-mix(in srgb, #16a34a 14%, var(--card))" : "color-mix(in srgb, #dc2626 12%, var(--card))" }}
          >
            <div className="mx-auto max-w-xl">
              <p className={`text-lg font-bold ${verdict.correct ? "text-green-700" : "text-red-700"}`}>{verdict.correct ? <EmojiText text={praise} /> : "Не совсем…"}</p>
              {verdict.note && <p className="mt-1 text-sm">{verdict.note}</p>}
              {verdict.solution && (
                <div className="mt-1 flex items-center gap-2">
                  <p className="text-sm">{!verdict.correct && <span className="muted">Правильно: </span>}<b>{verdict.solution}</b></p>
                  {/[a-z]/i.test(verdict.solution) && <SpeakButton text={verdict.solution.split(" — ")[0]} size="sm" withSlow={false} />}
                </div>
              )}
              <button onClick={next} className={`${verdict.correct ? "btn-good" : "btn-bad"} mt-3 w-full text-lg`}>Продолжить <ArrowRight size={18} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function VocabIntro({ items, title, autoSpeak, onDone }: { items: VocabItem[]; title: string; autoSpeak: boolean; onDone: () => void }) {
  const [k, setK] = useState(0);
  const item = items[k];
  useEffect(() => {
    if (autoSpeak && item) speak(item.en);
  }, [item, autoSpeak]);
  if (!item) return null;
  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-sm font-semibold muted">Новые слова · {title}</p>
      <motion.div key={k} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} className="card mt-6 flex w-full flex-col items-center gap-3 p-8">
        <Emoji e={item.emoji} size={136} label={item.en} />
        <p className="text-3xl font-bold">{item.en}</p>
        <p className="text-lg muted">{item.ru}</p>
        <SpeakButton text={item.en} />
      </motion.div>
      <div className="mt-4 flex gap-1.5">
        {items.map((_, j) => <span key={j} className="h-2 w-2 rounded-full" style={{ background: j <= k ? "var(--accent)" : "var(--line)" }} />)}
      </div>
      <button onClick={() => (k + 1 < items.length ? setK(k + 1) : onDone())} className="btn-primary mt-8 w-full text-lg">
        {k + 1 < items.length ? "Дальше" : "К заданиям"} <ArrowRight size={18} />
      </button>
    </div>
  );
}

function Finish({ summary, kids, showXp, showStars }: {
  summary: { stars: number; xpGained: number; streak: number; correct: number; total: number }; kids: boolean; showXp: boolean; showStars: boolean;
}) {
  const confetti = useMemo(
    () => Array.from({ length: kids ? 40 : 18 }, (_, j) => ({ x: Math.random() * 100, d: Math.random() * 0.6, e: ["⭐", "🎉", "✨", "🌟", "🎈"][j % 5] })),
    [kids],
  );
  return (
    <div className="relative mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center overflow-hidden px-4 text-center">
      {confetti.map((c, j) => (
        <motion.span key={j} className="pointer-events-none absolute top-0 text-2xl" style={{ left: `${c.x}%` }} initial={{ y: -40, opacity: 1 }} animate={{ y: "110vh", rotate: 360, opacity: 0.8 }} transition={{ duration: 2.4, delay: c.d, ease: "easeIn" }}><Emoji e={c.e} size={30} /></motion.span>
      ))}
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }} ><Emoji e="🏆" size={120} /></motion.div>
      <h1 className="mt-4 text-3xl font-extrabold">Урок пройден!</h1>
      <p className="mt-1 muted">Правильно {summary.correct} из {summary.total}</p>
      {showStars && (
        <div className="mt-6 flex gap-2">
          {[1, 2, 3].map((s) => (
            <motion.span key={s} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3 + s * 0.2, type: "spring" }}>
              <Star size={kids ? 64 : 48} className="text-amber-400" fill={s <= summary.stars ? "currentColor" : "none"} />
            </motion.span>
          ))}
        </div>
      )}
      <div className="mt-6 flex gap-3">
        {showXp && <span className="card flex items-center gap-1 px-4 py-2 font-bold accent"><Zap size={18} />+{summary.xpGained} XP</span>}
        {!kids && <span className="card px-4 py-2 font-bold text-orange-500"><Emoji e="🔥" /> {summary.streak}</span>}
      </div>
      <Link href="/learn" className="btn-primary mt-10 w-full text-lg">Продолжить</Link>
    </div>
  );
}
