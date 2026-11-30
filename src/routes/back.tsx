import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { toast } from "sonner";
import { Archive, CalendarClock, ChevronDown, Minimize2, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { actions, useSpider } from "@/lib/spider/store";
import { dayKey, needsThreeDayCheck } from "@/lib/spider/rules";
import type { ArchivedWeek, Task } from "@/lib/spider/types";
import { CodeChip, EmptyWeb, Muted, SheetCard, Stone, inputBase } from "@/components/spider/bits";
import { TaskSheet } from "@/components/spider/sheets";
import { pageHead } from "@/components/spider/meta";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/back")({
  head: () =>
    pageHead(
      "Back page",
      "Lessons on what I can do better, carried-over tasks and the 3-day check.",
    ),
  component: BackPage,
});

const day = (key: string, fmt: string) => format(new Date(`${key}T12:00`), fmt);

function BackPage() {
  const s = useSpider();
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const today = dayKey(new Date());
  const todays = s.lessons.filter((l) => l.date === today);
  const earlier = s.lessons.filter((l) => l.date !== today);
  const carried = s.tasks.filter(
    (t) => t.status === "open" && t.carriedDays > 0 && !needsThreeDayCheck(t),
  );
  const flagged = s.tasks.filter(needsThreeDayCheck);
  const sunday = new Date().getDay() === 0;

  return (
    <div className="space-y-4 pt-4">
      <h1 className="px-1 text-2xl font-semibold tracking-tight">Back page</h1>

      <SheetCard title="Lessons" aside={<Muted>today</Muted>}>
        <ul className="px-2">
          {todays.map((l) => (
            <li key={l.id} className="flex items-start gap-2 border-b border-border last:border-0">
              <span
                aria-hidden
                className="mt-[1.1rem] size-1.5 shrink-0 rounded-full bg-important"
              />
              <p className="flex-1 py-3 text-[15px] leading-snug">{l.text}</p>
              <button
                type="button"
                onClick={() => actions.deleteLesson(l.id)}
                aria-label="Remove lesson"
                className="grid size-11 shrink-0 place-items-center text-subtle hover:text-destructive"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <form
          className="mt-1 flex items-center gap-2 px-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            actions.addLesson(text.trim());
            setText("");
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="New lesson"
            placeholder={todays.length ? "Another lesson…" : "What could go better?"}
            className={inputBase}
          />
          <button
            type="submit"
            aria-label="Add lesson"
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"
          >
            <Plus className="size-4" strokeWidth={2.4} />
          </button>
        </form>
        {earlier.length > 0 && (
          <div className="mx-2 mt-3 border-t border-border pt-3">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Earlier this week
            </p>
            {earlier.map((l) => (
              <p key={l.id} className="flex gap-3 py-1.5 text-sm text-muted-foreground">
                <span className="w-8 shrink-0 font-mono text-[11px] leading-5 text-subtle">
                  {day(l.date, "EEE")}
                </span>
                {l.text}
              </p>
            ))}
          </div>
        )}
      </SheetCard>

      <SheetCard
        title="3-day check"
        aside={
          flagged.length > 0 ? (
            <span className="rounded-md bg-destructive/10 px-1.5 py-0.5 text-xs font-semibold text-destructive">
              {flagged.length} flagged
            </span>
          ) : undefined
        }
      >
        {flagged.length === 0 ? (
          <EmptyWeb>Nothing stuck for 3 days.</EmptyWeb>
        ) : (
          <ul className="divide-y divide-border px-2">
            {flagged.map((t) => (
              <ThreeDayRow key={t.id} task={t} />
            ))}
          </ul>
        )}
      </SheetCard>

      <SheetCard title="Carried over">
        {carried.length === 0 ? (
          <EmptyWeb>Nothing carried over.</EmptyWeb>
        ) : (
          <ul className="divide-y divide-border">
            {carried.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setEditing(t.id)}
                  className="flex w-full items-start gap-3 px-2 py-3 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <CodeChip code={t.code} />
                    <span className="mt-1 block text-[15px] font-medium leading-snug">
                      {t.title}
                    </span>
                    <Stone text={t.nextStone} />
                  </span>
                  <Muted className="pt-1">{t.carriedDays}d</Muted>
                </button>
              </li>
            ))}
          </ul>
        )}
      </SheetCard>

      <SheetCard
        title="Sunday rewrite"
        aside={
          sunday ? (
            <span className="text-xs font-semibold text-primary">It's Sunday</span>
          ) : undefined
        }
      >
        <div className="px-2 pb-2">
          <p className="text-sm text-muted-foreground">
            Copy every open item to a fresh week and archive this one. Week started{" "}
            {day(s.weekStarted, "EEE MMM d")}.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                className={cn(
                  "mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors",
                  sunday
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                <Archive className="size-4" strokeWidth={1.8} /> Rewrite for a fresh week
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="w-[calc(100%-2rem)] rounded-2xl border-border">
              <AlertDialogHeader>
                <AlertDialogTitle>Start a fresh week?</AlertDialogTitle>
                <AlertDialogDescription>
                  Open tasks come with you. Done tasks, handled follow-ups and this week's lessons
                  go to the archive.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-2">
                <AlertDialogCancel className="h-11 rounded-xl">Not yet</AlertDialogCancel>
                <AlertDialogAction
                  className="h-11 rounded-xl"
                  onClick={() => {
                    actions.sundayRewrite();
                    toast("Fresh week. Old one archived.");
                  }}
                >
                  Rewrite
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </SheetCard>

      {s.archive.length > 0 && (
        <SheetCard title="Past weeks" aside={<Muted>{s.archive.length}</Muted>}>
          <ul className="divide-y divide-border">
            {s.archive.map((w) => (
              <PastWeek key={w.id} week={w} />
            ))}
          </ul>
        </SheetCard>
      )}

      <TaskSheet taskId={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function PastWeek({ week }: { week: ArchivedWeek }) {
  const [open, setOpen] = useState(false);
  const done = week.tasks.filter((t) => t.status === "done");
  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex min-h-12 w-full items-center gap-3 px-2 text-left"
      >
        <span className="flex-1">
          <span className="block text-sm font-medium">
            {day(week.startedOn, "MMM d")} – {day(week.archivedOn, "MMM d")}
          </span>
          <span className="block text-xs text-muted-foreground">
            {done.length} done · {week.tasks.length - done.length} carried forward ·{" "}
            {week.lessons.length} lesson{week.lessons.length === 1 ? "" : "s"}
          </span>
        </span>
        <ChevronDown
          className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <div className="fade-up space-y-3 px-2 pb-3">
          {done.length > 0 && (
            <ul className="space-y-1">
              {done.map((t) => (
                <li key={t.id} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CodeChip code={t.code} />
                  <span className="truncate line-through decoration-1">{t.title}</span>
                </li>
              ))}
            </ul>
          )}
          {week.lessons.map((l) => (
            <p key={l.id} className="border-l-2 border-important/60 pl-3 text-sm">
              {l.text}
            </p>
          ))}
        </div>
      )}
    </li>
  );
}

function ThreeDayRow({ task }: { task: Task }) {
  const [mode, setMode] = useState<"none" | "shrink" | "schedule">("none");
  const [value, setValue] = useState("");
  const save = () => {
    if (!value.trim()) return;
    if (mode === "shrink") actions.updateTask(task.id, { nextStone: value.trim(), carriedDays: 0 });
    else actions.updateTask(task.id, { deadline: value, carriedDays: 0 });
    toast(mode === "shrink" ? "Smaller stone set." : "Scheduled. It's Locked in now.");
  };
  return (
    <li className="py-3">
      <div className="flex items-center gap-2">
        <CodeChip code={task.code} />
        <span className="text-xs font-semibold text-destructive">{task.carriedDays} days</span>
      </div>
      <p className="mt-1 text-[15px] font-medium">{task.title}</p>
      <Stone text={task.nextStone} />
      {mode === "none" ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setMode("shrink");
              setValue("");
            }}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted"
          >
            <Minimize2 className="size-4 text-primary" strokeWidth={1.8} />
            Shrink the stone
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("schedule");
              setValue("");
            }}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted"
          >
            <CalendarClock className="size-4 text-primary" strokeWidth={1.8} />
            Schedule it
          </button>
        </div>
      ) : (
        <form
          className="fade-up mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          {mode === "shrink" ? (
            <input
              autoFocus
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-label="Smaller stone"
              placeholder="Even smaller…"
              className={inputBase}
            />
          ) : (
            <input
              autoFocus
              type="datetime-local"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-label="Schedule for"
              className={inputBase}
            />
          )}
          <button
            type="submit"
            className="h-11 shrink-0 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setMode("none")}
            aria-label="Cancel"
            className="grid size-11 shrink-0 place-items-center text-muted-foreground"
          >
            <X className="size-4" />
          </button>
        </form>
      )}
    </li>
  );
}
