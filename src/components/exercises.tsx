"use client";
import { motion } from "framer-motion";
import { Mic, MicOff, RotateCcw, Square } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SpeakButton } from "./SpeakButton";
import { TappableText, WordPopover } from "./WordPopover";
import { listen, speak, sttSupported } from "@/lib/speech";
import { normalize, scorePronunciation, shuffle, toTiles, type WordMatch } from "@/lib/textCheck";
import type {
  AiCheckResponse, Learner, ListenBuildExercise, ListenChoiceExercise, ReadingExercise, SpeakExercise, WriteExercise,
} from "@/lib/types";

export interface Verdict {
  correct: boolean;
  /** Shown under "Правильный ответ" on mistakes. */
  solution?: string;
  /** Extra feedback text (AI comment, pronunciation score…). */
  note?: string;
  /** false → don't count in skill stats (e.g. speaking without a microphone). */
  counts?: boolean;
}

export interface ExerciseProps<E> {
  ex: E;
  learner: Learner;
  locked: boolean;
  onSubmit: (v: Verdict) => void;
}

const isEmojiOnly = (s: string) => /^[\p{Extended_Pictographic}‍️\s\d⃣]+$/u.test(s);

/* ------------------------------ Listening: choose ------------------------------ */

export function ListenChoice({ ex, learner, locked, onSubmit }: ExerciseProps<ListenChoiceExercise>) {
  const [picked, setPicked] = useState<number | null>(null);
  const kids = learner.ageMode === "kids";
  const options = useMemo(() => ex.options.map((o, i) => ({ ...o, i })), [ex]);

  useEffect(() => {
    setPicked(null);
    const t = setTimeout(() => speak(ex.audio, { rate: learner.slowAudio ? 0.8 : 1 }), 300);
    return () => clearTimeout(t);
  }, [ex, learner.slowAudio]);

  const choose = (i: number) => {
    if (locked) return;
    setPicked(i);
    if (kids) speak(ex.options[i].label, { lang: "ru-RU" });
    onSubmit({ correct: i === ex.answer, solution: `${ex.audio} — ${ex.options[ex.answer].label}` });
  };

  return (
    <div>
      <h2 className="text-xl font-bold">{ex.promptRu}</h2>
      <div className="my-8 flex justify-center"><SpeakButton text={ex.audio} size="lg" /></div>
      <div className={`grid gap-3 ${kids ? "grid-cols-1" : "grid-cols-1"}`}>
        {options.map((o) => {
          const state = !locked ? "" : o.i === ex.answer ? "!border-green-500 !bg-green-500/15" : o.i === picked ? "!border-red-500 !bg-red-500/15" : "opacity-60";
          return (
            <button key={o.i} disabled={locked} onClick={() => choose(o.i)} className={`card flex items-center gap-4 p-4 text-left text-lg font-medium transition active:scale-[0.98] ${state}`}>
              {o.emoji && <span className={kids ? "text-5xl" : "text-3xl"}>{o.emoji}</span>}
              {!(kids && o.emoji) && <span>{o.label}</span>}
              {kids && o.emoji && <span className="text-base muted">{o.label}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------ Tile builder (shared) ------------------------------ */

function TileBuilder({ target, distractors, locked, onCheck, seed }: {
  target: string; distractors: string[]; locked: boolean; onCheck: (built: string) => void; seed: number;
}) {
  const bank = useMemo(() => shuffle([...toTiles(target), ...distractors].map((w, id) => ({ w, id })), seed), [target, distractors, seed]);
  const [chosen, setChosen] = useState<number[]>([]);
  useEffect(() => {
    setChosen([]);
  }, [target]);

  const tap = (id: number) => {
    if (locked) return;
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
    const t = bank.find((b) => b.id === id);
    if (t) speak(t.w);
  };

  const built = chosen.map((id) => bank.find((b) => b.id === id)!.w).join(" ");

  return (
    <div>
      <div className="flex min-h-[4.5rem] flex-wrap content-start gap-2 border-b-2 border-dashed pb-3" style={{ borderColor: "var(--line)" }}>
        {chosen.map((id) => (
          <motion.button layoutId={`tile-${id}`} key={id} onClick={() => tap(id)} className="tile">{bank.find((b) => b.id === id)!.w}</motion.button>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {bank.map((b) =>
          chosen.includes(b.id) ? (
            <span key={b.id} className="tile invisible">{b.w}</span>
          ) : (
            <motion.button layoutId={`tile-${b.id}`} key={b.id} onClick={() => tap(b.id)} className="tile">{b.w}</motion.button>
          ),
        )}
      </div>
      <button disabled={locked || chosen.length === 0} onClick={() => onCheck(built)} className="btn-primary mt-8 w-full">Проверить</button>
    </div>
  );
}

/* ------------------------------ Listening: build ------------------------------ */

export function ListenBuild({ ex, learner, locked, onSubmit }: ExerciseProps<ListenBuildExercise>) {
  const seed = useMemo(() => Math.floor(Math.random() * 1e6), [ex]);
  useEffect(() => {
    const t = setTimeout(() => speak(ex.audio, { rate: learner.slowAudio ? 0.8 : 1 }), 300);
    return () => clearTimeout(t);
  }, [ex, learner.slowAudio]);
  return (
    <div>
      <h2 className="text-xl font-bold">{ex.promptRu}</h2>
      <div className="my-6 flex justify-center"><SpeakButton text={ex.audio} size="lg" /></div>
      <TileBuilder
        target={ex.audio} distractors={ex.distractors} locked={locked} seed={seed}
        onCheck={(built) => onSubmit({ correct: normalize(built) === normalize(ex.audio), solution: ex.audio })}
      />
    </div>
  );
}

/* ------------------------------ Reading ------------------------------ */

export function Reading({ ex, qIndex, learner, locked, onSubmit }: ExerciseProps<ReadingExercise> & { qIndex: number }) {
  const [word, setWord] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const q = ex.questions[qIndex];
  useEffect(() => {
    setPicked(null);
  }, [qIndex, ex]);
  const dialogue = ex.lines.every((l) => /^[A-Z]: /.test(l));

  const choose = (i: number) => {
    if (locked) return;
    setPicked(i);
    onSubmit({ correct: i === q.answer, solution: q.options[q.answer] });
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-bold">📖 {ex.title}</h2>
        <SpeakButton text={ex.lines.map((l) => l.replace(/^[A-Z]: /, "")).join(" ")} size="sm" />
      </div>
      <p className="mt-1 text-xs muted">Нажми на любое слово, чтобы увидеть перевод</p>
      <div className="card mt-3 space-y-2 p-4 text-lg leading-relaxed">
        {ex.lines.map((line, i) => {
          const m = line.match(/^([A-Z]): (.*)$/);
          return dialogue && m ? (
            <p key={i} className={`flex gap-2 ${m[1] === "B" ? "flex-row-reverse text-right" : ""}`}>
              <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: m[1] === "A" ? "var(--accent)" : "#64748b" }}>{m[1]}</span>
              <span className="rounded-2xl px-3 py-1.5" style={{ background: "var(--bg)" }}><TappableText text={m[2]} onWord={setWord} /></span>
            </p>
          ) : (
            <p key={i}><TappableText text={line} onWord={setWord} /></p>
          );
        })}
      </div>
      <div className="mt-6">
        <p className="font-semibold">{q.q}</p>
        {q.qRu && learner.level !== "B1" && <p className="text-sm muted">{q.qRu}</p>}
        <div className="mt-3 grid gap-2">
          {q.options.map((opt, i) => {
            const state = !locked ? "" : i === q.answer ? "!border-green-500 !bg-green-500/15" : i === picked ? "!border-red-500 !bg-red-500/15" : "opacity-60";
            return (
              <button key={i} disabled={locked} onClick={() => choose(i)} className={`card p-3 text-left font-medium transition active:scale-[0.98] ${state}`}>{opt}</button>
            );
          })}
        </div>
      </div>
      <WordPopover token={word} onClose={() => setWord(null)} />
    </div>
  );
}

/* ------------------------------ Writing ------------------------------ */

export function Write({ ex, learner, locked, onSubmit }: ExerciseProps<WriteExercise>) {
  const tileMode = learner.level === "preA1" || learner.level === "A1" || learner.ageMode === "kids";
  const seed = useMemo(() => Math.floor(Math.random() * 1e6), [ex]);
  const [text, setText] = useState("");
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    setText("");
  }, [ex]);

  const checkTyped = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/ai-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: ex.promptRu, expected: ex.answer, accept: ex.accept, answer: text, level: learner.level }),
      });
      const r = (await res.json()) as AiCheckResponse;
      onSubmit({
        correct: r.correct,
        solution: r.correct && r.corrected && normalize(r.corrected) !== normalize(text) ? r.corrected : r.correct ? undefined : (r.corrected || ex.answer),
        note: r.feedbackRu,
      });
    } catch {
      const ok = [ex.answer, ...(ex.accept ?? [])].some((a) => normalize(a) === normalize(text));
      onSubmit({ correct: ok, solution: ex.answer });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold">✍️ {ex.promptRu}</h2>
      {ex.hintRu && <p className="mt-1 text-sm muted">💡 {ex.hintRu}</p>}
      <div className="mt-6">
        {tileMode ? (
          <TileBuilder
            target={ex.answer} distractors={ex.distractors ?? []} locked={locked} seed={seed}
            onCheck={(built) =>
              onSubmit({ correct: [ex.answer, ...(ex.accept ?? [])].some((a) => normalize(a) === normalize(built)), solution: ex.answer })
            }
          />
        ) : (
          <>
            <textarea
              className="input min-h-[7rem] text-lg" placeholder="Напиши по-английски…" value={text} disabled={locked}
              autoCapitalize="sentences" autoCorrect="off" spellCheck={false}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && text.trim()) { e.preventDefault(); checkTyped(); } }}
            />
            <button disabled={locked || checking || !text.trim()} onClick={checkTyped} className="btn-primary mt-4 w-full">
              {checking ? "Проверяю…" : "Проверить"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ Speaking ------------------------------ */

export function Speak({ ex, learner, locked, onSubmit }: ExerciseProps<SpeakExercise>) {
  const [supported, setSupported] = useState(true);
  const [state, setState] = useState<"idle" | "listening" | "done" | "error">("idle");
  const [stopFn, setStopFn] = useState<(() => void) | null>(null);
  const [marks, setMarks] = useState<WordMatch[] | null>(null);
  const [score, setScore] = useState(0);
  const [heard, setHeard] = useState("");
  const [attempts, setAttempts] = useState(0);
  const passScore = learner.ageMode === "kids" ? 60 : 75;

  useEffect(() => {
    setSupported(sttSupported());
    setState("idle"); setMarks(null); setAttempts(0); setHeard("");
    const t = setTimeout(() => speak(ex.phrase, { rate: learner.slowAudio ? 0.8 : 1 }), 300);
    return () => clearTimeout(t);
  }, [ex, learner.slowAudio]);

  const start = async () => {
    setState("listening");
    const h = listen("en-US");
    setStopFn(() => h.stop);
    try {
      const { transcript, alternatives } = await h.result;
      const best = (alternatives.length ? alternatives : [transcript])
        .map((t) => ({ t, ...scorePronunciation(ex.phrase, t) }))
        .sort((a, b) => b.score - a.score)[0];
      setHeard(best?.t ?? "");
      setMarks(best?.marks ?? scorePronunciation(ex.phrase, "").marks);
      setScore(best?.score ?? 0);
      setAttempts((a) => a + 1);
      if (!best?.t) { setMarks(null); setState("error"); return; }
      setState("done");
      if ((best?.score ?? 0) >= passScore) {
        onSubmit({ correct: true, note: `Произношение: ${best!.score}%` });
      }
    } catch (e) {
      setState("error");
      if (e instanceof Error && /not-allowed|service-not-allowed/.test(e.message)) setSupported(false);
    } finally {
      setStopFn(null);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold">🗣️ Повтори вслух</h2>
      <div className="card mt-6 p-5 text-center">
        <p className="text-2xl font-semibold leading-snug">
          {marks ? marks.map((m, i) => <span key={i} className={m.ok ? "text-green-600" : "text-red-500"}>{m.word} </span>) : ex.phrase}
        </p>
        <p className="mt-2 muted">{ex.ru}</p>
        <div className="mt-4 flex justify-center"><SpeakButton text={ex.phrase} /></div>
      </div>

      {supported ? (
        <div className="mt-8 flex flex-col items-center gap-3">
          <motion.button
            disabled={locked}
            onClick={state === "listening" ? () => stopFn?.() : start}
            animate={state === "listening" ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={state === "listening" ? { repeat: Infinity, duration: 1.1 } : undefined}
            className={`grid h-24 w-24 place-items-center rounded-full text-white shadow-pop ${state === "listening" ? "bg-red-500" : ""}`}
            style={state === "listening" ? undefined : { background: "var(--accent)" }}
            aria-label={state === "listening" ? "Остановить" : "Говорить"}
          >
            {state === "listening" ? <Square size={36} fill="currentColor" /> : <Mic size={40} />}
          </motion.button>
          <p className="text-sm muted">{state === "listening" ? "Говори… нажми, чтобы закончить" : "Нажми и произнеси фразу"}</p>
          {state === "done" && !locked && (
            <div className="w-full text-center">
              <p className="font-semibold">Совпадение: {score}%{heard ? <span className="font-normal muted"> · услышал: «{heard}»</span> : null}</p>
              <p className="text-sm muted">Красным отмечены слова, которые стоит произнести чётче.</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button onClick={start} className="btn-ghost"><RotateCcw size={18} /> Ещё раз</button>
                <button onClick={() => onSubmit({ correct: false, note: `Произношение: ${score}%. Потренируйся ещё в словаре!`, solution: ex.phrase })} className="btn-ghost">
                  {attempts >= 2 ? "Дальше" : "Пропустить"}
                </button>
              </div>
            </div>
          )}
          {state === "error" && <p className="text-sm text-red-600">Не удалось расслышать. Проверь микрофон и попробуй ещё раз.</p>}
          {!locked && state !== "done" && (
            <button onClick={() => { stopFn?.(); onSubmit({ correct: true, counts: false, note: "Говорение пропущено — вернёмся к нему позже" }); }} className="mt-2 text-sm muted underline">
              Не могу говорить сейчас
            </button>
          )}
        </div>
      ) : (
        <div className="card mt-8 flex flex-col items-center gap-3 p-5 text-center">
          <MicOff className="muted" />
          <p className="muted">Распознавание речи недоступно в этом браузере (лучше всего работает в Chrome / Edge / Safari). Послушай и повтори фразу вслух.</p>
          <button disabled={locked} onClick={() => onSubmit({ correct: true, counts: false, note: "Без проверки микрофоном" })} className="btn-primary w-full">Я повторил(а)</button>
        </div>
      )}
    </div>
  );
}
