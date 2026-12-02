"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Lock, Play, Star } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { COURSE } from "@/content/course";
import { useApp } from "@/lib/store";
import { isUnlocked, nextLessonId } from "@/lib/progress";
import { mode, playerLevel } from "@/lib/mode";
import { LEVEL_LABEL } from "@/lib/types";
import { Emoji } from "@/components/Emoji";

const OFFSETS = [0, 56, 80, 56, 0, -56, -80, -56];

export default function Learn() {
  return (
    <AppShell>
      <LearnMap />
    </AppShell>
  );
}

function LearnMap() {
  const { learner } = useApp();
  if (!learner) return null;
  const next = nextLessonId(learner);
  const m = mode(learner);
  const pl = playerLevel(learner.xp);
  let nodeIndex = 0;

  return (
    <div className="pt-2">
      {learner.ageMode !== "kids" && (
        <div className="card mb-6 flex items-center gap-4 p-4">
          <div className="grid h-12 w-12 place-items-center rounded-full text-lg font-bold text-white" style={{ background: "var(--accent)" }}>{pl.level}</div>
          <div className="flex-1">
            <p className="text-sm font-semibold">{m.showStreak && learner.streak > 0 ? <><Emoji e="🔥" /> {learner.streak} дн. подряд · </> : ""}Уровень {pl.level}</p>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full" style={{ background: "var(--line)" }}>
              <div className="h-full rounded-full" style={{ width: `${Math.round(pl.progress * 100)}%`, background: "var(--accent)" }} />
            </div>
            <p className="mt-1 text-xs muted">до следующего уровня {pl.toNext} XP</p>
          </div>
        </div>
      )}

      {COURSE.map((unit) => (
        <section key={unit.id} className="mb-10">
          <div className={`mb-6 rounded-[var(--radius)] bg-gradient-to-r ${unit.color} p-4 text-white shadow-pop`}>
            <p className="text-xs font-semibold uppercase tracking-wide opacity-90">Unit {unit.order} · {LEVEL_LABEL[unit.level]}</p>
            <h2 className="mt-0.5 flex items-center gap-2 text-xl font-bold"><Emoji e={unit.emoji} size={34} />{unit.title}</h2>
            <p className="text-sm opacity-90">{unit.titleRu}</p>
          </div>
          <div className="flex flex-col items-center gap-5">
            {unit.lessons.map((lesson) => {
              const offset = OFFSETS[nodeIndex++ % OFFSETS.length];
              const done = learner.completed[lesson.id];
              const open = isUnlocked(learner, lesson.id);
              const isNext = lesson.id === next;
              const node = (
                <motion.div
                  whileTap={open ? { scale: 0.92 } : undefined}
                  animate={isNext ? { y: [0, -6, 0] } : undefined}
                  transition={isNext ? { repeat: Infinity, duration: 1.6 } : undefined}
                  className="flex flex-col items-center"
                  style={{ x: offset }}
                >
                  <div
                    className={`grid place-items-center rounded-full shadow-pop ${learner.ageMode === "kids" ? "h-24 w-24" : "h-20 w-20"} ${open ? "text-white" : "muted"}`}
                    style={{ background: done ? "#16a34a" : open ? "var(--accent)" : "var(--line)" }}
                  >
                    {done ? <Check size={36} /> : open ? (isNext ? <Play size={34} fill="currentColor" /> : (lesson.vocab[0] ? <Emoji e={lesson.vocab[0].emoji} size={learner.ageMode === "kids" ? 56 : 46} /> : null)) : <Lock size={28} />}
                  </div>
                  <p className="mt-2 max-w-[9rem] text-center text-sm font-semibold leading-tight">{lesson.title}</p>
                  <p className="max-w-[9rem] text-center text-xs muted">{lesson.titleRu}</p>
                  {done && m.showStars && (
                    <div className="mt-0.5 flex">
                      {[1, 2, 3].map((s) => <Star key={s} size={14} className="text-amber-400" fill={s <= done.stars ? "currentColor" : "none"} />)}
                    </div>
                  )}
                  {isNext && <span className="mt-1 rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ background: "var(--accent)" }}>Старт</span>}
                </motion.div>
              );
              return open ? (
                <Link key={lesson.id} href={`/lesson/${lesson.id}`} aria-label={lesson.title}>{node}</Link>
              ) : (
                <div key={lesson.id} aria-disabled>{node}</div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
