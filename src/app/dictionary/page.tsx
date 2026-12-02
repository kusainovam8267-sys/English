"use client";
import { motion } from "framer-motion";
import { Check, Layers, Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { SpeakButton } from "@/components/SpeakButton";
import { useApp } from "@/lib/store";
import { shuffle } from "@/lib/textCheck";
import type { DictEntry } from "@/lib/types";
import { Emoji } from "@/components/Emoji";

export default function DictionaryPage() {
  return (
    <AppShell>
      <Dictionary />
    </AppShell>
  );
}

function Dictionary() {
  const { learner, removeWord } = useApp();
  const [q, setQ] = useState("");
  const [training, setTraining] = useState(false);
  const words = useMemo(
    () => (learner?.dictionary ?? []).filter((d) => !q || d.word.toLowerCase().includes(q.toLowerCase()) || d.ru.toLowerCase().includes(q.toLowerCase())),
    [learner, q],
  );
  if (!learner) return null;
  if (training) return <Flashcards words={learner.dictionary} onClose={() => setTraining(false)} />;

  return (
    <div className="pt-2">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Мой словарь</h1>
          <p className="text-sm muted">{learner.dictionary.length} слов</p>
        </div>
        <button disabled={learner.dictionary.length < 2} onClick={() => setTraining(true)} className="btn-primary !py-2"><Layers size={18} /> Тренировка</button>
      </div>
      {learner.dictionary.length === 0 ? (
        <div className="card mt-6 p-6 text-center muted">
          <p><Emoji e="📒" size={64} /></p>
          <p className="mt-2">Здесь появятся слова из уроков. В текстах нажимай на слово и добавляй его кнопкой «+ В мой словарь».</p>
        </div>
      ) : (
        <>
          <label className="relative mt-4 block">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 muted" />
            <input className="input !pl-10" placeholder="Поиск" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <ul className="mt-4 grid gap-2">
            {words.map((d) => (
              <li key={d.word} className="card flex items-center gap-3 p-3">
                <SpeakButton text={d.word} size="sm" withSlow={false} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{d.word} {d.ipa && <span className="text-sm font-normal muted">/{d.ipa}/</span>}</p>
                  <p className="truncate text-sm muted">{d.ru}</p>
                </div>
                <button aria-label={`Удалить ${d.word}`} onClick={() => removeWord(d.word)} className="muted p-2"><Trash2 size={18} /></button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Flashcards({ words, onClose }: { words: DictEntry[]; onClose: () => void }) {
  const deck = useMemo(() => shuffle(words).slice(0, 15), [words]);
  const [k, setK] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const card = deck[k];

  const answer = (ok: boolean) => {
    if (ok) setKnown((n) => n + 1);
    setFlipped(false);
    setK((x) => x + 1);
  };

  if (!card) {
    return (
      <div className="pt-10 text-center">
        <p><Emoji e="🎉" size={80} /></p>
        <p className="mt-3 text-xl font-bold">Знаю {known} из {deck.length}</p>
        <button onClick={onClose} className="btn-primary mt-6">Готово</button>
      </div>
    );
  }

  return (
    <div className="pt-2">
      <div className="flex items-center justify-between">
        <p className="font-semibold">{k + 1} / {deck.length}</p>
        <button onClick={onClose} aria-label="Закрыть" className="muted"><X /></button>
      </div>
      <motion.button
        key={k + String(flipped)}
        initial={{ rotateY: 90 }} animate={{ rotateY: 0 }}
        onClick={() => setFlipped((f) => !f)}
        className="card mt-6 flex min-h-[14rem] w-full flex-col items-center justify-center gap-3 p-6"
      >
        <p className="text-3xl font-bold">{flipped ? card.ru : card.word}</p>
        <p className="text-sm muted">{flipped ? card.word : "нажми, чтобы перевернуть"}</p>
      </motion.button>
      <div className="mt-4 flex justify-center"><SpeakButton text={card.word} /></div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button onClick={() => answer(false)} className="btn-ghost"><X size={18} /> Повторить</button>
        <button onClick={() => answer(true)} className="btn-good"><Check size={18} /> Знаю</button>
      </div>
    </div>
  );
}
