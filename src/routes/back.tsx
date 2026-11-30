import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { toast } from "sonner";
import { Archive, CalendarClock, Minimize2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { actions, useHydrated, useSpider } from "@/lib/spider/store";
import { dayKey, needsThreeDayCheck } from "@/lib/spider/rules";
import type { Task } from "@/lib/spider/types";
import { CodeChip, EmptyWeb, SheetCard, Stone } from "@/components/spider/bits";
import { pageHead } from "@/components/spider/meta";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/back")({
  head: () => pageHead("Back page", "Lessons on what I can do better, carried-over tasks and the 3-day check."),
  component: BackPage,
});

function BackPage() {
  const s = useSpider();
  const hydrated = useHydrated();
  const [text, setText] = useState("");
  const today = hydrated ? dayKey(new Date()) : s.lastOpened;
  const todays = s.lessons.filter((l) => l.date === today);
  const earlier = s.lessons.filter((l) => l.date !== today);
  const carried = s.tasks.filter((t) => t.status === "open" && t.carriedDays > 0 && !needsThreeDayCheck(t));
  const flagged = s.tasks.filter(needsThreeDayCheck);
  const sunday = hydrated && new Date().getDay() === 0;

  return (
    <div className="space-y-5 pt-3">
      <h1 className="px-1 text-2xl font-semibold tracking-tight text-primary">Back page</h1>

      <SheetCard title="Lessons · today">
        {todays.length === 0 && <p className="py-2 text-sm text-muted-foreground">What could go better?</p>}
        <ul>
          {todays.map((l) => (
            <li key={l.id} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center">
              <p className="py-1.5 font-hand text-lg">{l.text}</p>
              <button type="button" onClick={() => actions.deleteLesson(l.id)} aria-label="Remove lesson" className="grid size-11 place-items-center text-muted-foreground/50 hover:text-destructive"><X className="size-4" /></button>
            </li>
          ))}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; actions.addLesson(text.trim()); setText(""); }}>
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label="New lesson" placeholder="next time I'll…" className="h-11 w-full bg-transparent font-hand text-lg placeholder:text-muted-foreground/50 focus:outline-hidden" />
        </form>
        {earlier.length > 0 && (
          <div className="mt-2 border-t border-rule pt-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Earlier this week</p>
            {earlier.map((l) => (
              <p key={l.id} className="py-1 font-hand text-base text-muted-foreground">
                <span className="mr-2 font-sans text-[11px] tabular-nums">{format(new Date(`${l.date}T12:00`), "EEE")}</span>{l.text}
              </p>
            ))}
          </div>
        )}
      </SheetCard>

      <SheetCard title="3-day check" aside={flagged.length > 0 ? <span className="text-xs font-semibold text-destructive">{flagged.length} flagged</span> : undefined}>
        {flagged.length === 0 ? <EmptyWeb>Nothing stuck for 3 days.</EmptyWeb> : (
          <ul className="divide-y divide-rule">{flagged.map((t) => <ThreeDayRow key={t.id} task={t} />)}</ul>
        )}
      </SheetCard>

      <SheetCard title="Carried over">
        {carried.length === 0 ? <EmptyWeb>Nothing carried over.</EmptyWeb> : (
          <ul className="divide-y divide-rule">
            {carried.map((t) => (
              <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-2.5">
                <div className="min-w-0">
                  <CodeChip code={t.code} />
                  <p className="font-hand text-lg">{t.title}</p>
                  <Stone text={t.nextStone} />
                </div>
                <span className="pt-1 text-xs tabular-nums text-muted-foreground">{t.carriedDays}d</span>
              </li>
            ))}
          </ul>
        )}
      </SheetCard>

      <SheetCard title="Sunday rewrite" aside={sunday ? <span className="text-xs font-semibold text-primary">It's Sunday</span> : undefined}>
        <p className="text-sm text-muted-foreground">Copy every open item to a fresh week and archive this one.{s.archive.length > 0 && ` ${s.archive.length} week${s.archive.length > 1 ? "s" : ""} archived.`}</p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button type="button" className={cn("mt-3 flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors", sunday ? "bg-primary text-primary-foreground" : "border border-primary/30 text-primary hover:bg-accent")}>
              <Archive className="size-4" strokeWidth={1.8} /> Rewrite for a fresh week
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Start a fresh week?</AlertDialogTitle>
              <AlertDialogDescription>Open tasks come with you. Done tasks, handled follow-ups and this week's lessons go to the archive.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Not yet</AlertDialogCancel>
              <AlertDialogAction onClick={() => { actions.sundayRewrite(); toast("Fresh page. Old week archived."); }}>Rewrite</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SheetCard>
    </div>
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
      <div className="flex items-center gap-2"><CodeChip code={task.code} /><span className="text-xs font-semibold text-destructive">{task.carriedDays} days</span></div>
      <p className="font-hand text-lg">{task.title}</p>
      <Stone text={task.nextStone} />
      {mode === "none" ? (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { setMode("shrink"); setValue(""); }} className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-primary/30 text-sm font-medium text-primary hover:bg-accent"><Minimize2 className="size-4" strokeWidth={1.8} />Shrink the stone</button>
          <button type="button" onClick={() => { setMode("schedule"); setValue(""); }} className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-primary/30 text-sm font-medium text-primary hover:bg-accent"><CalendarClock className="size-4" strokeWidth={1.8} />Schedule it</button>
        </div>
      ) : (
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); save(); }}>
          {mode === "shrink" ? (
            <input autoFocus value={value} onChange={(e) => setValue(e.target.value)} aria-label="Smaller stone" placeholder="even smaller…" className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-card px-3 font-hand text-lg focus:outline-hidden focus:ring-2 focus:ring-ring/40" />
          ) : (
            <input autoFocus type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} aria-label="Schedule for" className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-card px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-ring/40" />
          )}
          <button type="submit" className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">Save</button>
          <button type="button" onClick={() => setMode("none")} aria-label="Cancel" className="grid size-11 place-items-center text-muted-foreground"><X className="size-4" /></button>
        </form>
      )}
    </li>
  );
}
