import type { SpiderState, Task } from "./types";

const web = (
  id: string,
  order: number,
  code: string | null,
  title: string,
  energy: Task["energy"],
  nextStone: string,
): Task => ({ id, order, code, title, energy, nextStone, importance: 0, deadline: null, status: "open", carriedDays: 0 });

export function seedState(today: string): SpiderState {
  return {
    version: 1,
    mantra: "Nothing to hide, chase, or lose within myself creates freedom.",
    tasks: [
      { id: "t-math", order: 0, code: "T", title: "Math HW", energy: "medium", importance: 0, deadline: "2026-11-29T23:59", nextStone: "open the assignment page", status: "done", carriedDays: 0 },
      { id: "t-reales", order: 0, code: "T", title: "Real Es HW", energy: "medium", importance: 0, deadline: "2026-12-01T23:59", nextStone: "open the assignment page", status: "done", carriedDays: 0 },
      { id: "t-dpj", order: 0, code: "DPJ", title: "Dream Protocol Journal", energy: "low", importance: 3, deadline: "2026-12-06T21:00", nextStone: "journal next to the bed", status: "open", carriedDays: 0 },
      web("w1", 1, "ME1", "Watch Reality Bend IG + take notes", "low", "open IG, save the first reel"),
      web("w2", 2, "F3", "Claude Trading Tool", "high", "write 3 features in a note"),
      web("w3", 3, "FS", "Easy Remind", "high", "sketch the main screen"),
      web("w4", 4, "ME2", "Astrology chart notes", "medium", "find my birth time"),
      web("w5", 5, "F1", "Claude Board", "medium", "list 5 columns for the board"),
      web("w6", 6, "T", "Real Es crash course · counselor", "medium", "email counselor one question"),
      web("w7", 7, null, "Gut health / digestion", "low", "write down what I ate today"),
    ],
    waiting: [
      { id: "wait-glasses", title: "Glasses prescription (insurance)", note: "left voicemail", callbackWindow: "call back Monday 9am–6pm", done: false },
    ],
    missions: [
      {
        id: "m-dream",
        title: "Dream Protocol",
        code: "DPJ",
        items: [
          { id: "mi1", text: "journal before sleep and after waking", done: false },
          { id: "mi2", text: "hypnagogia?", done: false },
          { id: "mi3", text: "how to lucid dream + create a DR", done: false },
          { id: "mi4", text: "supps/nootropics for brain + sleep", done: false },
        ],
      },
    ],
    lessons: [{ id: "l1", date: today, text: "Make a short script before making calls." }],
    codes: [
      { id: "c-me", code: "ME", label: "personal", color: "purple" },
      { id: "c-me1", code: "ME1", label: "personal", color: "purple" },
      { id: "c-me2", code: "ME2", label: "personal", color: "purple" },
      { id: "c-f1", code: "F1", label: "flow (money)", color: "green" },
      { id: "c-f3", code: "F3", label: "flow (money)", color: "green" },
      { id: "c-fs", code: "FS", label: "flow support (tools)", color: "teal" },
      { id: "c-dpj", code: "DPJ", label: "Dream Protocol Journal", color: "purple" },
      { id: "c-t", code: "T", label: "school", color: "orange" },
    ],
    archive: [],
    lastOpened: today,
    weekStarted: today,
    night: false,
  };
}
