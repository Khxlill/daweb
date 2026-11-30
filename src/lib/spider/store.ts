import { useSyncExternalStore } from "react";
import { applyCarryOver, dayKey, sundayRewrite } from "./rules";
import { seedState } from "./seed";
import type { CodeDef, Lesson, SpiderState, Task, WaitingItem } from "./types";

const KEY = "spider-web:v1";
const serverState = seedState("2026-11-29");
let state: SpiderState = serverState;
let hydrated = false;
const listeners = new Set<() => void>();

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
function emit() {
  listeners.forEach((l) => l());
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked */
  }
}
function set(fn: (s: SpiderState) => SpiderState) {
  state = fn(state);
  persist();
  emit();
}

export const uid = () => crypto.randomUUID();

export function hydrate() {
  if (hydrated) return;
  const today = dayKey(new Date());
  let loaded: SpiderState | null = null;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) loaded = JSON.parse(raw) as SpiderState;
  } catch {
    loaded = null;
  }
  state = applyCarryOver(loaded ?? seedState(today), today);
  hydrated = true;
  persist();
  emit();
}

export const useSpider = () => useSyncExternalStore(subscribe, () => state, () => serverState);
export const useHydrated = () => useSyncExternalStore(subscribe, () => hydrated, () => false);
export const getSpider = () => state;

const patchTask = (id: string, p: Partial<Task>) =>
  set((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...p } : t)) }));

export const actions = {
  addTask(t: Omit<Task, "id" | "order" | "status" | "carriedDays">) {
    set((s) => ({
      ...s,
      tasks: [
        ...s.tasks,
        { ...t, id: uid(), status: "open", carriedDays: 0, order: Math.max(0, ...s.tasks.map((x) => x.order)) + 1 },
      ],
    }));
  },
  toggleTask(id: string) {
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: t.status === "done" ? "open" : "done" } : t)),
    }));
  },
  updateTask: patchTask,
  deleteTask(id: string) {
    set((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
  },
  reorderWeb(ids: string[]) {
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) => {
        const i = ids.indexOf(t.id);
        return i === -1 ? t : { ...t, order: i + 1 };
      }),
    }));
  },
  addWaiting(w: Omit<WaitingItem, "id" | "done">) {
    set((s) => ({ ...s, waiting: [...s.waiting, { ...w, id: uid(), done: false }] }));
  },
  toggleWaiting(id: string) {
    set((s) => ({ ...s, waiting: s.waiting.map((w) => (w.id === id ? { ...w, done: !w.done } : w)) }));
  },
  toggleMissionItem(missionId: string, itemId: string) {
    set((s) => ({
      ...s,
      missions: s.missions.map((m) =>
        m.id !== missionId ? m : { ...m, items: m.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) },
      ),
    }));
  },
  addMissionItem(missionId: string, text: string) {
    set((s) => ({
      ...s,
      missions: s.missions.map((m) =>
        m.id !== missionId ? m : { ...m, items: [...m.items, { id: uid(), text, done: false }] },
      ),
    }));
  },
  addLesson(text: string) {
    const l: Lesson = { id: uid(), date: dayKey(new Date()), text };
    set((s) => ({ ...s, lessons: [...s.lessons, l] }));
  },
  deleteLesson(id: string) {
    set((s) => ({ ...s, lessons: s.lessons.filter((l) => l.id !== id) }));
  },
  setMantra(mantra: string) {
    set((s) => ({ ...s, mantra }));
  },
  setCodes(codes: CodeDef[]) {
    set((s) => ({ ...s, codes }));
  },
  setNight(night: boolean) {
    set((s) => ({ ...s, night }));
  },
  sundayRewrite() {
    set((s) => sundayRewrite(s, dayKey(new Date()), uid()));
  },
};
