import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { actions, useSpider } from "@/lib/spider/store";
import { MAX_IMPORTANT, MSG_FULL, importantSlotsLeft, validateTask } from "@/lib/spider/rules";
import type { Energy, Importance } from "@/lib/spider/types";
import { Bangs, CodeChip, EnergyIcon, SheetCard, energyLabel } from "@/components/spider/bits";
import { pageHead } from "@/components/spider/meta";

export const Route = createFileRoute("/capture")({
  head: () => pageHead("Capture", "Quickly add a task with its code, energy, importance and next stone."),
  component: Capture,
});

const fieldLabel = "text-[11px] font-semibold uppercase tracking-[0.16em] text-primary";

function Capture() {
  const s = useSpider();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"task" | "waiting">("task");
  const [title, setTitle] = useState("");
  const [code, setCode] = useState<string | null>(null);
  const [energy, setEnergy] = useState<Energy>("medium");
  const [importance, setImportance] = useState<Importance>(0);
  const [stone, setStone] = useState("");
  const [deadline, setDeadline] = useState("");
  const [note, setNote] = useState("");
  const [windowText, setWindowText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const slots = importantSlotsLeft(s.tasks);

  const cycleImportance = () => {
    if (importance === 0 && slots === 0) {
      toast(MSG_FULL);
      return;
    }
    setImportance(((importance + 1) % 4) as Importance);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === "waiting") {
      if (!title.trim()) return setError("What are you waiting on?");
      actions.addWaiting({ title: title.trim(), note: note.trim(), callbackWindow: windowText.trim() });
      toast("Added to Waiting on.");
      void navigate({ to: "/" });
      return;
    }
    const draft = { title, importance, deadline: deadline || null, nextStone: stone };
    const err = validateTask(draft, s.tasks);
    if (err) return setError(err);
    actions.addTask({ title: title.trim(), code, energy, importance, deadline: deadline || null, nextStone: stone.trim() });
    toast("On the web.");
    void navigate({ to: "/" });
  };

  return (
    <form onSubmit={submit} className="space-y-5 pt-3">
      <div className="flex items-end justify-between px-1">
        <h1 className="text-2xl font-semibold tracking-tight text-primary">Capture</h1>
        <div role="tablist" className="flex rounded-full border border-border bg-card p-0.5 text-xs font-medium">
          {(["task", "waiting"] as const).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setError(null); }} className={cn("h-9 rounded-full px-3 transition-colors", mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
              {m === "task" ? "Task" : "Follow-up"}
            </button>
          ))}
        </div>
      </div>

      <SheetCard title={mode === "task" ? "Task" : "Waiting on"} bodyClassName="space-y-1">
        <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} aria-label={mode === "task" ? "Task" : "What you're waiting on"} placeholder={mode === "task" ? "what needs doing…" : "e.g. glasses prescription"} className="h-12 w-full bg-transparent font-hand text-2xl text-foreground placeholder:text-muted-foreground/50 focus:outline-hidden" />
        {mode === "waiting" && (
          <>
            <input value={note} onChange={(e) => setNote(e.target.value)} aria-label="Note" placeholder="note, e.g. left voicemail" className="h-11 w-full bg-transparent font-hand text-lg placeholder:text-muted-foreground/50 focus:outline-hidden" />
            <input value={windowText} onChange={(e) => setWindowText(e.target.value)} aria-label="Callback window" placeholder="callback window, e.g. call back Mon 9am–6pm" className="h-11 w-full bg-transparent font-hand text-lg placeholder:text-muted-foreground/50 focus:outline-hidden" />
          </>
        )}
      </SheetCard>

      {mode === "task" && (
        <>
          <section className="space-y-2 px-1">
            <p className={fieldLabel}>Code</p>
            <div className="flex flex-wrap gap-1.5">
              <ChipButton active={code === null} onClick={() => setCode(null)}><CodeChip code={null} /></ChipButton>
              {s.codes.map((c) => (
                <ChipButton key={c.id} active={code === c.code} onClick={() => setCode(c.code)}><CodeChip code={c.code} /></ChipButton>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 px-1">
            <div className="space-y-2">
              <p className={fieldLabel}>Energy</p>
              <div className="grid grid-cols-3 gap-1 rounded-2xl border border-border bg-card p-1">
                {(["high", "medium", "low"] as const).map((e) => (
                  <button key={e} type="button" aria-pressed={energy === e} onClick={() => setEnergy(e)} className={cn("flex h-11 items-center justify-center gap-1 rounded-xl text-sm font-medium transition-colors", energy === e ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent")}>
                    <EnergyIcon energy={e} className={cn("size-4", energy === e && "text-primary-foreground")} />
                    {energyLabel[e]}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className={fieldLabel}>Matters</p>
              <button type="button" onClick={cycleImportance} aria-label={`Importance ${importance}. Tap to change.`} className={cn("flex h-[3.25rem] min-w-24 items-center justify-center rounded-2xl border px-3 transition-colors", importance > 0 ? "border-important/40 bg-important/8" : "border-border bg-card")}>
                {importance > 0 ? <Bangs n={importance} className="text-2xl" /> : <span className="font-hand text-2xl text-muted-foreground/50">!</span>}
              </button>
              <p className="text-center text-[11px] text-muted-foreground">
                {importance > 0 ? slots - 1 : slots} of {MAX_IMPORTANT} slots left
              </p>
            </div>
          </section>

          <SheetCard title="Next stone" aside={<span className="text-[11px] text-muted-foreground">required · under 10 min</span>}>
            <input value={stone} onChange={(e) => setStone(e.target.value)} aria-label="Next stone" placeholder="the tiny thing to latch onto…" className="h-12 w-full bg-transparent font-hand text-xl placeholder:text-muted-foreground/50 focus:outline-hidden" />
          </SheetCard>

          <section className="space-y-2 px-1">
            <label htmlFor="deadline" className={fieldLabel}>Deadline {importance > 0 ? <span className="text-important">· required for "!"</span> : <span className="font-normal normal-case tracking-normal text-muted-foreground">(optional)</span>}</label>
            <input id="deadline" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring/40" />
          </section>
        </>
      )}

      {error && <p role="alert" className="rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">{error}</p>}

      <button type="submit" className="h-12 w-full rounded-2xl bg-primary text-sm font-semibold text-primary-foreground shadow-paper transition-transform active:scale-[0.99]">
        {mode === "task" ? "Add to the web" : "Add to Waiting on"}
      </button>
    </form>
  );
}

function ChipButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={cn("flex h-11 items-center rounded-xl border px-2.5 transition-colors", active ? "border-primary bg-primary/8" : "border-transparent hover:bg-accent")}>
      {children}
    </button>
  );
}
