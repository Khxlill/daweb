import { beforeEach, describe, expect, it } from "vitest";
import { addDays, webTasks } from "@/lib/spider/rules";
import { seedState } from "@/lib/spider/seed";
import { STORAGE_KEY, actions, getSpider, hydrate, normalizeState } from "@/lib/spider/store";

describe("dates", () => {
  it("addDays crosses month and year ends", () => {
    expect(addDays("2026-11-29", 2)).toBe("2026-12-01");
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });
  it("seed deadlines follow the first-open day", () => {
    const s = seedState("2027-03-10");
    const dl = Object.fromEntries(s.tasks.map((t) => [t.id, t.deadline]));
    expect(dl["t-math"]).toBe("2027-03-10T23:59");
    expect(dl["t-reales"]).toBe("2027-03-12T23:59");
    expect(dl["t-dpj"]).toBe("2027-03-17T21:00");
  });
});

describe("normalizeState", () => {
  it("rejects things that aren't a save", () => {
    expect(normalizeState(null, "2026-11-29")).toBeNull();
    expect(normalizeState("hello", "2026-11-29")).toBeNull();
  });
  it("fills in missing fields from an older or partial save", () => {
    const s = normalizeState({ tasks: [{ id: "a", title: "x" }], night: true }, "2026-11-29")!;
    expect(s.waiting).toEqual([]);
    expect(s.codes.length).toBeGreaterThan(0);
    expect(s.night).toBe(true);
    expect(s.tasks[0]).toMatchObject({
      code: null,
      deadline: null,
      importance: 0,
      status: "open",
      carriedDays: 0,
    });
  });
});

describe("store actions", () => {
  beforeEach(() => {
    localStorage.clear();
    hydrate();
  });

  it("persists changes to localStorage", () => {
    actions.setMantra("Keep going.");
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).mantra).toBe("Keep going.");
  });

  it("renaming a code carries over to tasks and missions", () => {
    const id = getSpider().codes.find((c) => c.code === "DPJ")!.id;
    actions.renameCode(id, "DREAM");
    const s = getSpider();
    expect(s.tasks.find((t) => t.id === "t-dpj")!.code).toBe("DREAM");
    expect(s.missions[0]!.code).toBe("DREAM");
    expect(s.codes.some((c) => c.code === "DPJ")).toBe(false);
  });

  it("a task moved back onto the web goes to the end of the order", () => {
    actions.updateTask("t-dpj", { importance: 0, deadline: null });
    const web = webTasks(getSpider().tasks);
    expect(web.at(-1)!.id).toBe("t-dpj");
  });

  it("deletes tasks and follow-ups", () => {
    actions.deleteTask("w1");
    actions.deleteWaiting("wait-glasses");
    const s = getSpider();
    expect(s.tasks.some((t) => t.id === "w1")).toBe(false);
    expect(s.waiting).toHaveLength(0);
  });
});
