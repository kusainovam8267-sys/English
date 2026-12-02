"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookMarked, Flame, Map, Star, User, Zap } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useApp } from "@/lib/store";
import { mode, playerLevel } from "@/lib/mode";
import { LEVEL_LABEL } from "@/lib/types";
import { Emoji } from "./Emoji";

const NAV = [
  { href: "/learn", label: "Путь", icon: Map },
  { href: "/dictionary", label: "Словарь", icon: BookMarked },
  { href: "/profile", label: "Профиль", icon: User },
];

/** Guards routes that need an active learner with a level, renders header + bottom nav. */
export function AppShell({ children, requireLevel = true }: { children: ReactNode; requireLevel?: boolean }) {
  const { ready, learner } = useApp();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (!ready) return;
    if (!learner) router.replace("/");
    else if (requireLevel && !learner.level) router.replace("/placement");
  }, [ready, learner, requireLevel, router]);

  if (!ready || !learner) return <div className="grid min-h-dvh place-items-center muted">Загрузка…</div>;

  const m = mode(learner);
  const pl = playerLevel(learner.xp);

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 backdrop-blur" style={{ background: "color-mix(in srgb, var(--bg) 85%, transparent)" }}>
        <Link href="/profile" className="flex min-w-0 items-center gap-2">
          <Emoji e={learner.avatar} size={38} />
          <span className="min-w-0">
            <span className="block truncate font-semibold leading-tight">{learner.name}</span>
            {learner.level && <span className="block text-xs muted">{LEVEL_LABEL[learner.level]}</span>}
          </span>
        </Link>
        <div className="flex items-center gap-3 text-sm font-semibold">
          {m.showStreak && (
            <span className="flex items-center gap-1 text-orange-500" title="Дней подряд"><Flame size={18} />{learner.streak}</span>
          )}
          {m.showStars && (
            <span className="flex items-center gap-1 text-amber-500" title="Звёзды"><Star size={18} fill="currentColor" />{learner.stars}</span>
          )}
          {m.showXp && (
            <span className="flex items-center gap-1 accent" title={`Уровень ${pl.level}`}><Zap size={18} />{learner.xp}</span>
          )}
        </div>
      </header>
      <main className="flex-1 px-4 pb-28">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t pb-[env(safe-area-inset-bottom)]" style={{ background: "var(--card)", borderColor: "var(--line)" }}>
        <div className="mx-auto flex max-w-xl justify-around">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = path.startsWith(href);
            return (
              <Link key={href} href={href} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-medium ${active ? "accent" : "muted"}`}>
                <Icon size={learner.ageMode === "kids" ? 28 : 22} />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
