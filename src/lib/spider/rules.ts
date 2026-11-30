import type { Importance, SpiderState, Task } from "./types";

export const MAX_IMPORTANT = 3;

export function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Shift a YYYY-MM-DD day key by n days. */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

export function daysBetween(from: string, to: string): number {
  const a = new Date(`${from}T00:00:00Z`).getTime();
  const b = new Date(`${to}T00:00:00Z`).getTime();
  return Math.round((b - a) / 86_400_000);
}

export function openImportantCount(tasks: Task[], excludeId?: string): number {
  return tasks.filter((t) => t.status === "open" && t.importance > 0 && t.id !== excludeId).length;
}

export function importantSlotsLeft(tasks: Task[], excludeId?: string): number {
  return Math.max(0, MAX_IMPORTANT - openImportantCount(tasks, excludeId));
}

export interface TaskDraft {
  title: string;
  importance: Importance;
  deadline: string | null;
  nextStone: string;
}

export const MSG_FULL =
  "You already have 3 things that matter. Finish or lower one before adding another.";

/** Rules 2–4: max 3 "!" tasks, "!" needs a deadline, every task needs a next stone. */
export function validateTask(d: TaskDraft, tasks: Task[], excludeId?: string): string | null {
  if (!d.title.trim()) return "Give the task a name first.";
  if (d.importance > 0 && importantSlotsLeft(tasks, excludeId) === 0) return MSG_FULL;
  if (d.importance > 0 && !d.deadline) return 'A "!" task needs a deadline you set for yourself.';
  if (!d.nextStone.trim()) return "Every task needs a next stone: something tiny to latch onto.";
  return null;
}

const byDeadline = (a: Task, b: Task) => (a.deadline ?? "").localeCompare(b.deadline ?? "");

/** Rule 1: deadline tasks always sit at the top (Locked in). */
export function lockedIn(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.deadline && t.importance === 0).sort(byDeadline);
}

export function mattersToMe(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.importance > 0).sort(byDeadline);
}

export function webTasks(tasks: Task[]): Task[] {
  return tasks.filter((t) => !t.deadline && t.importance === 0).sort((a, b) => a.order - b.order);
}

/** Rule 5: carried over 3 days gets flagged. */
export function needsThreeDayCheck(t: Task): boolean {
  return t.status === "open" && t.carriedDays >= 3;
}

export function applyCarryOver(s: SpiderState, today: string): SpiderState {
  const diff = daysBetween(s.lastOpened, today);
  if (diff <= 0) return s;
  return {
    ...s,
    lastOpened: today,
    tasks: s.tasks.map((t) =>
      t.status === "open" ? { ...t, carriedDays: t.carriedDays + diff } : t,
    ),
  };
}

/** Rule 6: copy open items to a fresh week, archive the old one. */
export function sundayRewrite(s: SpiderState, today: string, archiveId: string): SpiderState {
  const open = s.tasks.filter((t) => t.status === "open");
  let i = 1;
  const tasks = open.map((t) => (!t.deadline && t.importance === 0 ? { ...t, order: i++ } : t));
  return {
    ...s,
    archive: [
      {
        id: archiveId,
        startedOn: s.weekStarted,
        archivedOn: today,
        tasks: s.tasks,
        lessons: s.lessons,
      },
      ...s.archive,
    ],
    tasks,
    lessons: [],
    waiting: s.waiting.filter((w) => !w.done),
    weekStarted: today,
  };
}

export function formatCountdown(deadline: string, now: number): { label: string; soon: boolean } {
  const ms = new Date(deadline).getTime() - now;
  if (ms < 0) return { label: "past due", soon: true };
  const mins = Math.floor(ms / 60_000);
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  const label = d > 0 ? `${d}d ${h}h left` : h > 0 ? `${h}h ${m}m left` : `${m}m left`;
  return { label, soon: ms < 86_400_000 };
}
