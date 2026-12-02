"use client";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { AVATARS } from "@/lib/mode";
import { speak } from "@/lib/speech";
import type { AgeMode } from "@/lib/types";
import { Emoji } from "@/components/Emoji";

const AGE_OPTIONS: { mode: AgeMode; emoji: string; title: string; sub: string }[] = [
  { mode: "kids", emoji: "🧸", title: "Kids", sub: "5–8 лет · картинки, озвучка, звёздочки" },
  { mode: "teen", emoji: "🎮", title: "Junior / Teen", sub: "9–15 лет · XP, уровни, серии дней" },
  { mode: "adult", emoji: "💼", title: "Adult", sub: "16+ · лаконично, фокус на прогрессе" },
];

export default function Start() {
  const { createLearner } = useApp();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [age, setAge] = useState<AgeMode | null>(null);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);

  const chooseAge = (m: AgeMode) => {
    setAge(m);
    if (m === "kids") speak("Как тебя зовут?", { lang: "ru-RU" });
    setStep(1);
  };

  const finish = async () => {
    if (!age) return;
    setBusy(true);
    await createLearner({ name, avatar, ageMode: age, pin: pin.length === 4 ? pin : undefined });
    router.replace("/placement");
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <button aria-label="Назад" onClick={() => (step === 0 ? router.push("/") : setStep(step - 1))} className="btn-ghost !p-2"><ArrowLeft size={20} /></button>
        <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: "var(--line)" }}>
          <motion.div className="h-full rounded-full" style={{ background: "var(--accent)" }} animate={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.section key="age" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <h1 className="text-2xl font-bold">Кто будет заниматься?</h1>
            <p className="mt-1 muted">От этого зависит, как выглядят уроки. Можно поменять позже.</p>
            <div className="mt-6 grid gap-3">
              {AGE_OPTIONS.map((o) => (
                <button key={o.mode} onClick={() => chooseAge(o.mode)} className="card flex items-center gap-4 p-4 text-left transition active:scale-[0.98]">
                  <Emoji e={o.emoji} size={56} />
                  <span>
                    <span className="block text-lg font-semibold">{o.title}</span>
                    <span className="block text-sm muted">{o.sub}</span>
                  </span>
                </button>
              ))}
            </div>
          </motion.section>
        )}

        {step === 1 && (
          <motion.section key="name" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <h1 className="text-2xl font-bold">{age === "adult" ? "Как вас зовут?" : "Как тебя зовут?"}</h1>
            <input autoFocus className="input mt-4 text-lg" placeholder="Имя" maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
            <p className="mt-6 mb-2 font-semibold">Выбери аватар</p>
            <div className="grid grid-cols-8 gap-2">
              {AVATARS.map((a) => (
                <button key={a} onClick={() => setAvatar(a)} className={`grid aspect-square place-items-center rounded-xl transition ${a === avatar ? "scale-110 ring-2" : "opacity-70"}`} style={{ background: "var(--card)", ["--tw-ring-color" as string]: "var(--accent)" }}><Emoji e={a} size="72%" /></button>
              ))}
            </div>
            <button disabled={!name.trim()} onClick={() => setStep(2)} className="btn-primary mt-8 w-full">Дальше <ArrowRight size={18} /></button>
          </motion.section>
        )}

        {step === 2 && (
          <motion.section key="pin" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <h1 className="text-2xl font-bold">ПИН-код профиля</h1>
            <p className="mt-1 muted">
              Необязательно. Пригодится, если на одном устройстве занимается несколько человек — например, дети 9 и 12 лет. Каждый входит в свой профиль по 4 цифрам.
            </p>
            <input
              inputMode="numeric" pattern="[0-9]*" maxLength={4} className="input mt-4 text-center text-2xl tracking-[0.6em]"
              placeholder="••••" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            />
            <div className="mt-8 grid gap-3">
              <button disabled={busy || (pin.length > 0 && pin.length < 4)} onClick={finish} className="btn-primary w-full">
                {pin.length === 4 ? "Сохранить и начать" : "Начать без ПИН"} <ArrowRight size={18} />
              </button>
            </div>
            <p className="mt-6 text-center text-xs muted">Это гостевой старт: прогресс хранится на устройстве. Привязать аккаунт для синхронизации можно в профиле.</p>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
