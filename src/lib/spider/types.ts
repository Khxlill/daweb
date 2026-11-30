export type Energy = "high" | "medium" | "low";
export type CodeColor = "purple" | "green" | "teal" | "orange" | "ink";
export type Importance = 0 | 1 | 2 | 3;

export interface CodeDef {
  id: string;
  code: string;
  label: string;
  color: CodeColor;
}

export interface Task {
  id: string;
  title: string;
  code: string | null;
  order: number;
  energy: Energy;
  importance: Importance;
  /** Local date-time string, e.g. 2026-12-01T23:59 (no timezone). */
  deadline: string | null;
  nextStone: string;
  status: "open" | "done";
  carriedDays: number;
}

export interface WaitingItem {
  id: string;
  title: string;
  note: string;
  callbackWindow: string;
  done: boolean;
}

export interface MissionItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Mission {
  id: string;
  title: string;
  code: string | null;
  items: MissionItem[];
}

export interface Lesson {
  id: string;
  date: string; // YYYY-MM-DD
  text: string;
}

export interface ArchivedWeek {
  id: string;
  startedOn: string;
  archivedOn: string;
  tasks: Task[];
  lessons: Lesson[];
}

export interface SpiderState {
  version: 1;
  mantra: string;
  tasks: Task[];
  waiting: WaitingItem[];
  missions: Mission[];
  lessons: Lesson[];
  codes: CodeDef[];
  archive: ArchivedWeek[];
  lastOpened: string;
  weekStarted: string;
  night: boolean;
}
