import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSpider } from "@/lib/spider/store";
import { MAX_IMPORTANT, MSG_FULL, importantSlotsLeft, validateTask } from "@/lib/spider/rules";
import type { Energy, Importance, Task } from "@/lib/spider/types";
import { Bangs, CodeChip, EnergyIcon, energyLabel, fieldLabel, inputBase } from "./bits";

export type TaskFields = Pick<
  Task,
  "title" | "code" | "energy" | "importance" | "deadline" | "nextStone"
>;

export function TaskForm({
  initial,
  excludeId,
  submitLabel,
  onSubmit,
  autoFocus,
  footer,
}: {
  initial?: Partial<TaskFields>;
  excludeId?: string;
  submitLabel: string;
  onSubmit: (t: TaskFields) => void;
  autoFocus?: boolean;
  footer?: ReactNode;
}) {
  const s = useSpider();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [code, setCode] = useState<string | null>(initial?.code ?? null);
  const [energy, setEnergy] = useState<Energy>(initial?.energy ?? "medium");
  const [importance, setImportance] = useState<Importance>(initial?.importance ?? 0);
  const [stone, setStone] = useState(initial?.nextStone ?? "");
  const [deadline, setDeadline] = useState(initial?.deadline ?? "");
  const [error, setError] = useState<string | null>(null);
  const slots = importantSlotsLeft(s.tasks, excludeId);

  const cycleImportance = () => {
    if (importance === 0 && slots === 0) {
      toast(MSG_FULL);
      return;
    }
    setImportance(((importance + 1) % 4) as Importance);
    setError(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateTask(
      { title, importance, deadline: deadline || null, nextStone: stone },
      s.tasks,
      excludeId,
    );
    if (err) return setError(err);
    onSubmit({
      title: title.trim(),
      code,
      energy,
      importance,
      deadline: deadline || null,
      nextStone: stone.trim(),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <input
        autoFocus={autoFocus}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Task"
        placeholder="What needs doing?"
        className="h-12 w-full bg-transparent text-xl font-semibold tracking-tight text-foreground placeholder:text-subtle placeholder:font-medium focus:outline-none"
      />

      <div className="space-y-2">
        <label htmlFor="stone" className={fieldLabel}>
          Next stone{" "}
          <span className="font-normal normal-case tracking-normal text-subtle">
            · required, under 10 min
          </span>
        </label>
        <input
          id="stone"
          value={stone}
          onChange={(e) => setStone(e.target.value)}
          placeholder="The tiny thing to latch onto"
          className={inputBase}
        />
      </div>

      <div className="space-y-2">
        <p className={fieldLabel}>Code</p>
        <div className="-mx-1 flex flex-wrap gap-1">
          <ChipButton active={code === null} onClick={() => setCode(null)}>
            <CodeChip code={null} />
          </ChipButton>
          {s.codes.map((c) => (
            <ChipButton key={c.id} active={code === c.code} onClick={() => setCode(c.code)}>
              <CodeChip code={c.code} />
            </ChipButton>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
        <div className="space-y-2">
          <p className={fieldLabel}>Energy</p>
          <div className="grid grid-cols-3 gap-0.5 rounded-xl bg-muted p-0.5">
            {(["high", "medium", "low"] as const).map((e) => (
              <button
                key={e}
                type="button"
                aria-pressed={energy === e}
                onClick={() => setEnergy(e)}
                className={cn(
                  "flex h-10 items-center justify-center gap-1 rounded-[10px] text-[13px] font-medium transition-all",
                  energy === e ? "bg-card text-foreground shadow-card" : "text-muted-foreground",
                )}
              >
                <EnergyIcon energy={e} className={cn("size-4", energy === e && "text-primary")} />
                {energyLabel[e]}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <p className={fieldLabel}>Matters</p>
          <button
            type="button"
            onClick={cycleImportance}
            aria-label={`Importance ${importance}. Tap to change.`}
            className={cn(
              "flex h-11 w-20 items-center justify-center rounded-xl border transition-colors",
              importance > 0 ? "border-important/40 bg-important/10" : "border-input bg-card",
            )}
          >
            {importance > 0 ? (
              <Bangs n={importance} className="text-lg" />
            ) : (
              <span className="text-lg font-bold text-subtle">!</span>
            )}
          </button>
        </div>
      </div>
      <p className="-mt-3 text-right text-[11px] text-muted-foreground">
        {importance > 0 ? Math.max(0, slots - 1) : slots} of {MAX_IMPORTANT} "!" slots left
      </p>

      <div className="space-y-2">
        <label htmlFor="deadline" className={fieldLabel}>
          Deadline{" "}
          {importance > 0 ? (
            <span className="text-important">· required for "!"</span>
          ) : (
            <span className="font-normal normal-case tracking-normal text-subtle">· optional</span>
          )}
        </label>
        <div className="relative">
          <input
            id="deadline"
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={cn(inputBase, "pr-11")}
          />
          {deadline && (
            <button
              type="button"
              onClick={() => setDeadline("")}
              aria-label="Clear deadline"
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="fade-up rounded-xl bg-important/10 px-4 py-3 text-sm font-medium text-foreground"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        className="h-12 w-full rounded-xl bg-primary text-[15px] font-semibold text-primary-foreground transition-transform active:scale-[0.99]"
      >
        {submitLabel}
      </button>
      {footer}
    </form>
  );
}

function ChipButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex h-10 items-center rounded-lg px-1.5 transition-colors",
        active ? "bg-primary/10 ring-1 ring-inset ring-primary/40" : "hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}
