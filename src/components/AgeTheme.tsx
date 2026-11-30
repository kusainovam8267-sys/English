"use client";
import { useEffect } from "react";
import { useApp } from "@/lib/store";

/** Mirrors the active learner's age mode onto <html data-age> so CSS tokens switch. */
export function AgeTheme() {
  const { learner } = useApp();
  useEffect(() => {
    const el = document.documentElement;
    if (learner) el.dataset.age = learner.ageMode;
    else delete el.dataset.age;
  }, [learner]);
  return null;
}
