"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BookmarkCheck, BookmarkPlus, X } from "lucide-react";
import { lookup, normalizeToken } from "@/content/lexicon";
import { useApp } from "@/lib/store";
import { SpeakButton } from "./SpeakButton";

/** Bottom sheet card for a tapped word: translation, IPA, audio, "+ В мой словарь". */
export function WordPopover({ token, onClose }: { token: string | null; onClose: () => void }) {
  const { learner, addWord } = useApp();
  const entry = token ? lookup(token) : undefined;
  const word = token ? normalizeToken(token) : "";
  const saved = !!learner?.dictionary.some((d) => d.word.toLowerCase() === (entry?.word ?? word).toLowerCase());

  return (
    <AnimatePresence>
      {token && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-black/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-label={`Слово ${word}`}
            className="card fixed inset-x-0 bottom-0 z-50 mx-auto max-w-xl rounded-b-none p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 320 }}
          >
            <button aria-label="Закрыть" onClick={onClose} className="absolute right-3 top-3 muted"><X /></button>
            <div className="flex items-center gap-4">
              <SpeakButton text={word} size="md" />
              <div>
                <p className="text-2xl font-bold">{word}</p>
                {entry?.ipa && <p className="muted">/{entry.ipa}/</p>}
              </div>
            </div>
            <p className="mt-3 text-lg">{entry?.ru ?? <span className="muted">Перевод пока не добавлен</span>}</p>
            {entry && (
              <button
                disabled={saved}
                onClick={() => addWord({ word: entry.word, ru: entry.ru, ipa: entry.ipa })}
                className={`${saved ? "btn-ghost" : "btn-primary"} mt-4 w-full`}
              >
                {saved ? <><BookmarkCheck size={18} /> В словаре</> : <><BookmarkPlus size={18} /> В мой словарь</>}
              </button>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/** Renders text with every word tappable. */
export function TappableText({ text, onWord }: { text: string; onWord: (w: string) => void }) {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((p, i) =>
        /^\s+$/.test(p) || !/[A-Za-z]/.test(p) ? (
          <span key={i}>{p}</span>
        ) : (
          <button key={i} type="button" onClick={() => onWord(p)} className="rounded px-0.5 underline decoration-dotted decoration-1 underline-offset-4 hover:bg-black/5" style={{ textDecorationColor: "var(--muted)" }}>
            {p}
          </button>
        ),
      )}
    </>
  );
}
