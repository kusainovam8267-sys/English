"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Cloud, CloudOff, LogOut, RefreshCw, Snail, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ALL_LESSONS } from "@/content/course";
import { useApp } from "@/lib/store";
import { playerLevel } from "@/lib/mode";
import { LEVELS, LEVEL_LABEL, SKILL_LABEL, type AgeMode, type Skill } from "@/lib/types";
import { Emoji, EmojiText } from "@/components/Emoji";

export default function ProfilePage() {
  return (
    <AppShell>
      <Profile />
    </AppShell>
  );
}

const AGE_LABEL: Record<AgeMode, string> = { kids: "🧸 Kids", teen: "🎮 Teen", adult: "💼 Adult" };

function Profile() {
  const { learner, update, setLevel, signOutLearner, removeLearner, cloudEnabled, session, syncState, signOutAccount, learners } = useApp();
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  if (!learner) return null;
  const done = Object.keys(learner.completed).length;
  const pl = playerLevel(learner.xp);

  return (
    <div className="grid gap-4 pt-2">
      <div className="card flex items-center gap-4 p-4">
        <Emoji e={learner.avatar} size={64} />
        <div className="flex-1">
          <p className="text-xl font-bold">{learner.name}</p>
          <p className="text-sm muted">{learner.level ? LEVEL_LABEL[learner.level] : "уровень не определён"} · уровень игрока {pl.level}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <Stat value={learner.xp} label="XP" />
        <Stat value={`${learner.streak} 🔥`} label="дней подряд" />
        <Stat value={`${done}/${ALL_LESSONS.length}`} label="уроков" />
      </div>

      <section className="card p-4">
        <h2 className="font-semibold">Навыки</h2>
        <div className="mt-3 grid gap-3">
          {(Object.keys(SKILL_LABEL) as Skill[]).map((s) => {
            const st = learner.skillStats[s];
            const pct = st.total ? Math.round((st.correct / st.total) * 100) : 0;
            return (
              <div key={s}>
                <div className="flex justify-between text-sm"><span>{SKILL_LABEL[s].ru}</span><span className="muted">{st.total ? `${pct}% · ${st.total} заданий` : "—"}</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full" style={{ background: "var(--line)" }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--accent)" }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card grid gap-4 p-4">
        <h2 className="font-semibold">Настройки</h2>
        <div>
          <p className="mb-2 text-sm muted">Режим интерфейса</p>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(AGE_LABEL) as AgeMode[]).map((a) => (
              <button key={a} onClick={() => update({ ageMode: a })} className={`${learner.ageMode === a ? "btn-primary" : "btn-ghost"} !px-2 !py-2 text-sm`}><EmojiText text={AGE_LABEL[a]} /></button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm muted">Уровень</p>
          <div className="grid grid-cols-4 gap-2">
            {LEVELS.map((l) => (
              <button key={l} onClick={() => setLevel(l)} className={`${learner.level === l ? "btn-primary" : "btn-ghost"} !px-2 !py-2 text-sm`}>{l === "preA1" ? "Pre-A1" : l}</button>
            ))}
          </div>
          <Link href="/placement" className="mt-2 inline-flex items-center gap-1 text-sm accent"><RefreshCw size={14} /> Пройти тест заново</Link>
        </div>
        <label className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2"><Snail size={18} /> Замедленная автоозвучка</span>
          <input type="checkbox" className="h-5 w-5" checked={learner.slowAudio} onChange={(e) => update({ slowAudio: e.target.checked })} />
        </label>
      </section>

      <section className="card grid gap-3 p-4">
        <h2 className="font-semibold">Аккаунт и семья</h2>
        {cloudEnabled ? (
          session ? (
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2"><Cloud size={18} className="text-green-600" />{session.user.email}<span className="muted">· {syncState === "syncing" ? "синхронизация…" : syncState === "error" ? "ошибка синхронизации" : "сохранено"}</span></span>
              <button onClick={signOutAccount} className="muted underline">Выйти</button>
            </div>
          ) : (
            <Link href="/account" className="btn-ghost"><Cloud size={18} /> Привязать аккаунт (email)</Link>
          )
        ) : (
          <p className="flex items-start gap-2 text-sm muted"><CloudOff size={18} className="shrink-0" />Облачная синхронизация не настроена — прогресс хранится на этом устройстве.</p>
        )}
        <button onClick={() => { signOutLearner(); router.replace("/"); }} className="btn-ghost"><Users size={18} /> Сменить профиль ({learners.length})</button>
        <button onClick={() => { signOutLearner(); router.push("/start"); }} className="btn-ghost">+ Добавить ученика</button>
        {confirmDelete ? (
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setConfirmDelete(false)} className="btn-ghost">Отмена</button>
            <button onClick={() => { removeLearner(learner.id); router.replace("/"); }} className="btn-bad">Удалить</button>
          </div>
        ) : (
          <button onClick={() => setConfirmDelete(true)} className="flex items-center justify-center gap-2 py-2 text-sm text-red-600"><Trash2 size={16} /> Удалить профиль</button>
        )}
      </section>
      <button onClick={() => { signOutLearner(); router.replace("/"); }} className="flex items-center justify-center gap-2 py-2 text-sm muted"><LogOut size={16} /> Выйти из профиля</button>
    </div>
  );
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="card p-3">
      <p className="text-xl font-bold">{typeof value === "string" ? <EmojiText text={value} /> : value}</p>
      <p className="text-xs muted">{label}</p>
    </div>
  );
}
