"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { supabase } from "@/lib/supabase";

export default function Account() {
  const { cloudEnabled, session, learner } = useApp();
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup" | "magic">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session) router.replace(learner ? "/profile" : "/");
  }, [session, learner, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = supabase();
    if (!sb) return;
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "magic") {
        const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        setMsg({ ok: true, text: "Ссылка для входа отправлена на почту." });
      } else if (mode === "signup") {
        const { error, data } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        setMsg({ ok: true, text: data.session ? "Аккаунт создан!" : "Проверь почту, чтобы подтвердить аккаунт." });
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Ошибка входа" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 py-6">
      <Link href={learner ? "/profile" : "/"} className="btn-ghost w-fit !p-2" aria-label="Назад"><ArrowLeft size={20} /></Link>
      <h1 className="mt-6 text-2xl font-bold">Аккаунт</h1>
      <p className="mt-1 muted">Аккаунт хранит прогресс всех учеников семьи в облаке и открывает его на любом устройстве. Текущие профили на этом устройстве привяжутся автоматически.</p>

      {!cloudEnabled ? (
        <div className="card mt-6 p-4 text-sm muted">
          Облако не настроено. Добавьте <code>NEXT_PUBLIC_SUPABASE_URL</code> и <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> в переменные окружения (см. README).
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 grid gap-3">
          <div className="grid grid-cols-3 gap-2 text-sm">
            {([["signin", "Вход"], ["signup", "Регистрация"], ["magic", "По ссылке"]] as const).map(([k, label]) => (
              <button type="button" key={k} onClick={() => setMode(k)} className={`${mode === k ? "btn-primary" : "btn-ghost"} !px-2 !py-2`}>{label}</button>
            ))}
          </div>
          <input className="input" type="email" required autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {mode !== "magic" && (
            <input className="input" type="password" required minLength={6} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="Пароль (мин. 6 символов)" value={password} onChange={(e) => setPassword(e.target.value)} />
          )}
          <button disabled={busy} className="btn-primary">{mode === "magic" ? <><Mail size={18} /> Прислать ссылку</> : mode === "signup" ? "Создать аккаунт" : "Войти"}</button>
          {msg && <p className={`text-sm ${msg.ok ? "text-green-600" : "text-red-600"}`}>{msg.text}</p>}
        </form>
      )}
    </div>
  );
}
