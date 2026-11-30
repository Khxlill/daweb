import { describe, expect, it } from "vitest";
import {
  applyCarryOver,
  lockedIn,
  needsThreeDayCheck,
  sundayRewrite,
  validateTask,
  webTasks,
} from "@/lib/spider/rules";
import { seedState } from "@/lib/spider/seed";
import type { Task } from "@/lib/spider/types";

const t = (p: Partial<Task>): Task => ({
  id: Math.random().toString(),
  title: "x",
  code: null,
  order: 1,
  energy: "low",
  importance: 0,
  deadline: null,
  nextStone: "s",
  status: "open",
  carriedDays: 0,
  ...p,
});

describe("Spider Web rules", () => {
  it("deadline tasks sit in Locked in, not the web", () => {
    const tasks = [t({ id: "a" }), t({ id: "b", deadline: "2026-12-01T10:00" })];
    expect(lockedIn(tasks).map((x) => x.id)).toEqual(["b"]);
    expect(webTasks(tasks).map((x) => x.id)).toEqual(["a"]);
  });
  it("blocks a 4th open ! task", () => {
    const tasks = [1, 2, 3].map(() => t({ importance: 1, deadline: "2026-12-01T10:00" }));
    expect(
      validateTask(
        { title: "y", importance: 1, deadline: "2026-12-02T10:00", nextStone: "s" },
        tasks,
      ),
    ).toMatch(/3 things/);
    tasks[0]!.status = "done";
    expect(
      validateTask(
        { title: "y", importance: 1, deadline: "2026-12-02T10:00", nextStone: "s" },
        tasks,
      ),
    ).toBeNull();
  });
  it("! task needs a deadline", () => {
    expect(validateTask({ title: "y", importance: 2, deadline: null, nextStone: "s" }, [])).toMatch(
      /deadline/,
    );
  });
  it("every task needs a next stone", () => {
    expect(validateTask({ title: "y", importance: 0, deadline: null, nextStone: " " }, [])).toMatch(
      /stone/,
    );
  });
  it("flags after 3 carried days", () => {
    const s = {
      ...seedState("2026-11-29"),
      tasks: [t({ id: "a" }), t({ id: "b", status: "done" })],
    };
    const next = applyCarryOver(s, "2026-12-02");
    expect(next.tasks[0]!.carriedDays).toBe(3);
    expect(needsThreeDayCheck(next.tasks[0]!)).toBe(true);
    expect(next.tasks[1]!.carriedDays).toBe(0);
  });
  it("Sunday rewrite keeps open items and archives the old week", () => {
    const s = {
      ...seedState("2026-11-29"),
      tasks: [t({ id: "a" }), t({ id: "b", status: "done" })],
    };
    const next = sundayRewrite(s, "2026-12-06", "w");
    expect(next.tasks.map((x) => x.id)).toEqual(["a"]);
    expect(next.archive[0]!.tasks).toHaveLength(2);
  });
});
