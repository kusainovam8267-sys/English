import { ALL_LESSONS } from "@/content/course";
import { LEVELS, type Learner } from "./types";

export function isUnlocked(learner: Learner, lessonId: string): boolean {
  const idx = ALL_LESSONS.findIndex((x) => x.lesson.id === lessonId);
  if (idx <= 0) return true;
  const { unit } = ALL_LESSONS[idx];
  const learnerLevel = LEVELS.indexOf(learner.level ?? "preA1");
  if (LEVELS.indexOf(unit.level) <= learnerLevel) return true;
  return Boolean(learner.completed[ALL_LESSONS[idx - 1].lesson.id]);
}

/** The lesson the learner should do next (first unlocked & not completed). */
export function nextLessonId(learner: Learner): string | null {
  const learnerLevel = LEVELS.indexOf(learner.level ?? "preA1");
  const atLevel = ALL_LESSONS.find(
    (x) => LEVELS.indexOf(x.unit.level) >= learnerLevel && !learner.completed[x.lesson.id] && isUnlocked(learner, x.lesson.id),
  );
  if (atLevel) return atLevel.lesson.id;
  const any = ALL_LESSONS.find((x) => !learner.completed[x.lesson.id] && isUnlocked(learner, x.lesson.id));
  return any?.lesson.id ?? null;
}
