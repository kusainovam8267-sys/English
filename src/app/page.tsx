"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Cloud, Lock, Plus, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { PinPad } from "@/components/PinPad";
import type { Learner } from "@/lib/types";
import { Emoji } from "@/components/Emoji";

export default function Welcome() {
  const { ready, learner, learners, switchLearner, cloudEnabled, session } = useApp();
  const router = useRouter();
  const [pinFor, setPinFor] = useState<Learner | null>(null);
  const [pinError, setPinError] = useState<string>();

  useEffect(() => {
    if (ready && learner) router.replace(learner.level ? "/learn" : "/placement");
  }, [ready, learner, router]);

  const pick = async (l: Learner) => {
    if (l.pinHash) return setPinFor(l);
    await switchLearner(l.id);
  };

  const onPin = useCallback(
    async (pin: string) => {
      if (!pinFor) return;
      const ok = await switchLearner(pinFor.id, pin);
      if (!ok) setPinError("Неверный ПИН, попробуй ещё раз");
    },
    [pinFor, switchLearner],
  );

  if (!ready || learner) return <div className="grid min-h-dvh place-items-center muted">Загрузка…</div>;

  if (pinFor) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 px-4">
        <Emoji e={pinFor.avatar} size={88} />
        <PinPad title={`ПИН для ${pinFor.name}`} onComplete={onPin} error={pinError} />
        <button className="muted text-sm underline" onClick={() => { setPinFor(null); setPinError(undefined); }}>Назад</button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-1 flex-col items-center justify-center text-center">
        <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ repeat: Infinity, repeatDelay: 2.5, duration: 0.8 }} className="mb-4"><Emoji e="👋" size={120} /></motion.div>
        <h1 className="text-3xl font-extrabold tracking-tight">English Path</h1>
        <p className="mt-2 max-w-xs muted">Английский с нуля до B1. Слушай, читай, пиши и говори — в своём темпе.</p>

        <div className="mt-8 grid w-full gap-3">
          <Link href="/start" className="btn-primary w-full text-lg"><Sparkles size={20} /> Начать</Link>
          {cloudEnabled && !session && (
            <Link href="/account" className="btn-ghost w-full"><Cloud size={18} /> Войти в аккаунт</Link>
          )}
        </div>

        {learners.length > 0 && (
          <div className="mt-10 w-full">
            <p className="mb-3 text-sm font-semibold muted">Кто сегодня занимается?</p>
            <div className="grid grid-cols-3 gap-3">
              {learners.map((l) => (
                <button key={l.id} onClick={() => pick(l)} className="card flex flex-col items-center gap-1 p-3 transition active:scale-95">
                  <Emoji e={l.avatar} size={56} />
                  <span className="flex items-center gap-1 truncate text-sm font-medium">{l.pinHash && <Lock size={12} />}{l.name}</span>
                </button>
              ))}
              <Link href="/start" className="card flex flex-col items-center justify-center gap-1 p-3 muted">
                <Plus size={28} /><span className="text-sm">Добавить</span>
              </Link>
            </div>
          </div>
        )}
      </motion.div>
      <p className="mt-8 text-center text-xs muted">Прогресс сохраняется на этом устройстве{cloudEnabled ? " и в облаке после входа" : ""}.</p>
    </div>
  );
}
