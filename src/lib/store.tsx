"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import type { AgeMode, DictEntry, Learner, Level, Skill } from "./types";
import { cloudEnabled, deleteLearnerRemote, pullLearners, pushLearners, supabase } from "./supabase";

const STORAGE_KEY = "english-path:v1";

interface Persisted {
  activeId: string | null;
  learners: Learner[];
}

const emptySkills = (): Learner["skillStats"] => ({
  listening: { correct: 0, total: 0 },
  reading: { correct: 0, total: 0 },
  writing: { correct: 0, total: 0 },
  speaking: { correct: 0, total: 0 },
});

function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export async function hashPin(pin: string, learnerId: string): Promise<string> {
  const data = new TextEncoder().encode(`${learnerId}:${pin}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function load(): Persisted {
  if (typeof window === "undefined") return { activeId: null, learners: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Persisted;
  } catch {
    /* storage unavailable or corrupted */
  }
  return { activeId: null, learners: [] };
}

function save(p: Persisted) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* ignore quota / private mode */
  }
}

/** Merge two learner lists, newest updatedAt wins per id. */
function merge(a: Learner[], b: Learner[]): Learner[] {
  const map = new Map<string, Learner>();
  for (const l of [...a, ...b]) {
    const cur = map.get(l.id);
    if (!cur || l.updatedAt > cur.updatedAt) map.set(l.id, l);
  }
  return [...map.values()].sort((x, y) => x.createdAt - y.createdAt);
}

export interface LessonOutcome {
  lessonId: string;
  correct: number;
  total: number;
  perSkill: Partial<Record<Skill, { correct: number; total: number }>>;
}

interface AppCtx {
  ready: boolean;
  learners: Learner[];
  learner: Learner | null;
  session: Session | null;
  cloudEnabled: boolean;
  syncState: "off" | "idle" | "syncing" | "error";
  createLearner(input: { name: string; avatar: string; ageMode: AgeMode; pin?: string }): Promise<Learner>;
  switchLearner(id: string, pin?: string): Promise<boolean>;
  signOutLearner(): void;
  update(patch: Partial<Learner> | ((l: Learner) => Partial<Learner>)): void;
  setLevel(level: Level): void;
  recordLesson(o: LessonOutcome): { stars: number; xpGained: number; streak: number };
  addWord(e: Omit<DictEntry, "addedAt">): void;
  removeWord(word: string): void;
  removeLearner(id: string): void;
  signOutAccount(): Promise<void>;
}

const Ctx = createContext<AppCtx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>({ activeId: null, learners: [] });
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [syncState, setSyncState] = useState<AppCtx["syncState"]>(cloudEnabled ? "idle" : "off");
  const pushTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setState(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) save(state);
  }, [state, ready]);

  // Supabase session + initial pull/merge
  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session || !ready) return;
    setSyncState("syncing");
    pullLearners()
      .then((remote) => {
        setState((s) => {
          const learners = merge(s.learners, remote);
          return { activeId: s.activeId ?? learners[0]?.id ?? null, learners };
        });
        setSyncState("idle");
      })
      .catch(() => setSyncState("error"));
  }, [session, ready]);

  // Debounced push
  useEffect(() => {
    if (!session || !ready) return;
    clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(() => {
      setSyncState("syncing");
      pushLearners(state.learners)
        .then(() => setSyncState("idle"))
        .catch(() => setSyncState("error"));
    }, 1500);
    return () => clearTimeout(pushTimer.current);
  }, [state.learners, session, ready]);

  const learner = useMemo(() => state.learners.find((l) => l.id === state.activeId) ?? null, [state]);

  const patchActive = useCallback((fn: (l: Learner) => Partial<Learner>) => {
    setState((s) => ({
      ...s,
      learners: s.learners.map((l) => (l.id === s.activeId ? { ...l, ...fn(l), updatedAt: Date.now() } : l)),
    }));
  }, []);

  const createLearner: AppCtx["createLearner"] = useCallback(async ({ name, avatar, ageMode, pin }) => {
    const id = uid();
    const now = Date.now();
    const l: Learner = {
      id, name: name.trim() || "Learner", avatar, ageMode, level: null,
      pinHash: pin ? await hashPin(pin, id) : undefined,
      xp: 0, stars: 0, streak: 0, lastActiveDay: null, completed: {}, dictionary: [],
      skillStats: emptySkills(), slowAudio: ageMode === "kids", createdAt: now, updatedAt: now,
    };
    setState((s) => ({ activeId: id, learners: [...s.learners, l] }));
    return l;
  }, []);

  const switchLearner: AppCtx["switchLearner"] = useCallback(
    async (id, pin) => {
      const target = state.learners.find((l) => l.id === id);
      if (!target) return false;
      if (target.pinHash) {
        if (!pin || (await hashPin(pin, id)) !== target.pinHash) return false;
      }
      setState((s) => ({ ...s, activeId: id }));
      return true;
    },
    [state.learners],
  );

  const value: AppCtx = {
    ready,
    learners: state.learners,
    learner,
    session,
    cloudEnabled,
    syncState,
    createLearner,
    switchLearner,
    signOutLearner: () => setState((s) => ({ ...s, activeId: null })),
    update: (patch) => patchActive((l) => (typeof patch === "function" ? patch(l) : patch)),
    setLevel: (level) => patchActive(() => ({ level })),
    recordLesson: (o) => {
      const score = o.total ? Math.round((o.correct / o.total) * 100) : 0;
      const stars = score >= 90 ? 3 : score >= 70 ? 2 : 1;
      const today = dayKey();
      const yesterday = dayKey(new Date(Date.now() - 86_400_000));
      let streak = 1;
      let xpGained = o.correct * 10 + stars * 5;
      if (learner) {
        streak = learner.lastActiveDay === today ? learner.streak || 1 : learner.lastActiveDay === yesterday ? learner.streak + 1 : 1;
        const prev = learner.completed[o.lessonId];
        if (prev) xpGained = Math.round(xpGained / 2); // replay = half XP
      }
      patchActive((l) => {
        const prev = l.completed[o.lessonId];
        const skillStats = { ...l.skillStats };
        for (const [k, v] of Object.entries(o.perSkill) as [Skill, { correct: number; total: number }][]) {
          skillStats[k] = { correct: skillStats[k].correct + v.correct, total: skillStats[k].total + v.total };
        }
        const bestStars = Math.max(prev?.stars ?? 0, stars);
        return {
          xp: l.xp + xpGained,
          stars: l.stars + Math.max(0, bestStars - (prev?.stars ?? 0)),
          streak,
          lastActiveDay: today,
          skillStats,
          completed: {
            ...l.completed,
            [o.lessonId]: { stars: bestStars, score: Math.max(prev?.score ?? 0, score), completedAt: Date.now() },
          },
        };
      });
      return { stars, xpGained, streak };
    },
    addWord: (e) =>
      patchActive((l) =>
        l.dictionary.some((d) => d.word.toLowerCase() === e.word.toLowerCase())
          ? {}
          : { dictionary: [{ ...e, addedAt: Date.now() }, ...l.dictionary] },
      ),
    removeWord: (word) => patchActive((l) => ({ dictionary: l.dictionary.filter((d) => d.word !== word) })),
    removeLearner: (id) => {
      setState((s) => {
        const learners = s.learners.filter((l) => l.id !== id);
        return { activeId: s.activeId === id ? null : s.activeId, learners };
      });
      deleteLearnerRemote(id).catch(() => {});
    },
    signOutAccount: async () => {
      await supabase()?.auth.signOut();
      setSession(null);
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useApp must be used inside AppProvider");
  return c;
}
