import { useSyncExternalStore } from "react";
import { applyCarryOver, dayKey, sundayRewrite } from "./rules";
import { seedState } from "./seed";
import type { CodeDef, Lesson, SpiderState, Task, WaitingItem } from "./types";

export const STORAGE_KEY = "spider-web:v1";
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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

const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

/**
 * Accept whatever was saved and fill in anything missing, so an older or partly
 * corrupted save never crashes the app. Returns null if it isn't a save at all.
 */
export function normalizeState(raw: unknown, today: string): SpiderState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<SpiderState>;
  const base = seedState(today);
  return {
    version: 1,
    mantra: typeof r.mantra === "string" ? r.mantra : base.mantra,
    tasks: arr<Task>(r.tasks).map((t) => ({
      ...t,
      code: t.code ?? null,
      deadline: t.deadline ?? null,
      nextStone: t.nextStone ?? "",
      importance: t.importance ?? 0,
      energy: t.energy ?? "medium",
      status: t.status === "done" ? "done" : "open",
      carriedDays: t.carriedDays ?? 0,
      order: t.order ?? 0,
    })),
    waiting: arr<WaitingItem>(r.waiting),
    missions: arr(r.missions),
    lessons: arr(r.lessons),
    codes: Array.isArray(r.codes) ? r.codes : base.codes,
    archive: arr(r.archive),
    lastOpened: typeof r.lastOpened === "string" ? r.lastOpened : today,
    weekStarted: typeof r.weekStarted === "string" ? r.weekStarted : today,
    night: r.night === true,
  };
}

export function hydrate() {
  if (hydrated) return;
  const today = dayKey(new Date());
  let loaded: SpiderState | null = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) loaded = normalizeState(JSON.parse(raw), today);
  } catch {
    loaded = null;
  }
  state = applyCarryOver(loaded ?? seedState(today), today);
  hydrated = true;
  persist();
  emit();
}

export const useSpider = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => serverState,
  );
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => hydrated,
    () => false,
  );
export const getSpider = () => state;

type TaskFields = Omit<Task, "id" | "order" | "status" | "carriedDays">;

export const actions = {
  addTask(t: TaskFields) {
    set((s) => ({
      ...s,
      tasks: [
        ...s.tasks,
        {
          ...t,
          id: uid(),
          status: "open",
          carriedDays: 0,
          order: Math.max(0, ...s.tasks.map((x) => x.order)) + 1,
        },
      ],
    }));
  },
  toggleTask(id: string) {
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, status: t.status === "done" ? "open" : "done" } : t,
      ),
    }));
  },
  updateTask(id: string, p: Partial<Task>) {
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) => {
        if (t.id !== id) return t;
        const next = { ...t, ...p };
        // Moving a task back onto the web puts it at the end of the order.
        const wasOnWeb = !t.deadline && t.importance === 0;
        const onWeb = !next.deadline && next.importance === 0;
        if (onWeb && !wasOnWeb) next.order = Math.max(0, ...s.tasks.map((x) => x.order)) + 1;
        return next;
      }),
    }));
  },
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
  updateWaiting(id: string, p: Partial<WaitingItem>) {
    set((s) => ({ ...s, waiting: s.waiting.map((w) => (w.id === id ? { ...w, ...p } : w)) }));
  },
  toggleWaiting(id: string) {
    set((s) => ({
      ...s,
      waiting: s.waiting.map((w) => (w.id === id ? { ...w, done: !w.done } : w)),
    }));
  },
  deleteWaiting(id: string) {
    set((s) => ({ ...s, waiting: s.waiting.filter((w) => w.id !== id) }));
  },
  toggleMissionItem(missionId: string, itemId: string) {
    set((s) => ({
      ...s,
      missions: s.missions.map((m) =>
        m.id !== missionId
          ? m
          : { ...m, items: m.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) },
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
  deleteMissionItem(missionId: string, itemId: string) {
    set((s) => ({
      ...s,
      missions: s.missions.map((m) =>
        m.id !== missionId ? m : { ...m, items: m.items.filter((i) => i.id !== itemId) },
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
  /** Rename a code and carry the new name onto every task and mission that used it. */
  renameCode(id: string, code: string) {
    set((s) => {
      const old = s.codes.find((c) => c.id === id)?.code;
      if (old === undefined || old === code) return s;
      const swap = (c: string | null) => (c === old ? code : c);
      return {
        ...s,
        codes: s.codes.map((c) => (c.id === id ? { ...c, code } : c)),
        tasks: s.tasks.map((t) => ({ ...t, code: swap(t.code) })),
        missions: s.missions.map((m) => ({ ...m, code: swap(m.code) })),
      };
    });
  },
  setNight(night: boolean) {
    set((s) => ({ ...s, night }));
  },
  sundayRewrite() {
    set((s) => sundayRewrite(s, dayKey(new Date()), uid()));
  },
};
