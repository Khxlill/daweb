import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { actions, uid, useSpider } from "@/lib/spider/store";
import type { CodeColor, CodeDef } from "@/lib/spider/types";
import {
  Bangs,
  CodeChip,
  EnergyIcon,
  SheetCard,
  chipColor,
  inputBase,
} from "@/components/spider/bits";
import { pageHead } from "@/components/spider/meta";

export const Route = createFileRoute("/key")({
  head: () => pageHead("Key", "My codes and rules, readable at a glance."),
  component: KeyPage,
});

const RULES = [
  "Deadline tasks always sit at the top.",
  'Max 3 "!" tasks.',
  'Every "!" task needs a self-set deadline.',
  "Every task needs a next stone.",
  'A task carried over 3 days: "Shrink the stone" or "Schedule it."',
  "Sunday rewrite: open items move to a fresh week.",
  "Order is never locked.",
];
const COLORS: CodeColor[] = ["purple", "green", "teal", "orange", "ink"];

function KeyPage() {
  const s = useSpider();
  const [editing, setEditing] = useState(false);
  const groups = Array.from(new Set(s.codes.map((c) => c.label)));

  return (
    <div className="space-y-4 pt-4">
      <h1 className="px-1 text-2xl font-semibold tracking-tight">Key</h1>

      <SheetCard
        title="Codes"
        aside={
          <button
            type="button"
            onClick={() => setEditing(!editing)}
            className="-mr-2 h-9 rounded-full px-3 text-xs font-semibold text-primary hover:bg-accent"
          >
            {editing ? "Done" : "Edit"}
          </button>
        }
      >
        {editing ? (
          <CodeEditor />
        ) : (
          <dl className="divide-y divide-border px-2">
            {groups.map((g) => (
              <div key={g} className="flex items-center justify-between gap-3 py-3">
                <dd className="flex flex-wrap gap-1.5">
                  {s.codes
                    .filter((c) => c.label === g)
                    .map((c) => (
                      <CodeChip key={c.id} code={c.code} />
                    ))}
                </dd>
                <dt className="text-right text-sm text-muted-foreground">{g}</dt>
              </div>
            ))}
          </dl>
        )}
      </SheetCard>

      <SheetCard title="Marks">
        <dl className="divide-y divide-border px-2 text-sm">
          <div className="flex items-center justify-between py-3">
            <dt className="flex gap-3">
              <Bangs n={1} />
              <Bangs n={2} />
              <Bangs n={3} />
            </dt>
            <dd className="text-muted-foreground">important to me, not urgent</dd>
          </div>
          {(["high", "medium", "low"] as const).map((e) => (
            <div key={e} className="flex items-center justify-between py-3">
              <dt className="flex items-center gap-2 font-medium">
                <EnergyIcon energy={e} className="text-primary" />
                <span className="capitalize">{e}</span>
              </dt>
              <dd className="text-muted-foreground">energy</dd>
            </div>
          ))}
        </dl>
      </SheetCard>

      <SheetCard title="Rules">
        <ol className="space-y-2.5 px-2 py-1">
          {RULES.map((r, i) => (
            <li key={r} className="flex gap-3 text-sm leading-relaxed">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-[10.5px] font-semibold text-primary">
                {i + 1}
              </span>
              {r}
            </li>
          ))}
        </ol>
        <p className="mx-2 mt-4 border-t border-border pb-1 pt-3 text-sm font-medium text-primary">
          Small checkpoints / setups for completion.
        </p>
      </SheetCard>

      <MantraEditor />
    </div>
  );
}

function CodeRow({ c, all }: { c: CodeDef; all: CodeDef[] }) {
  const [draft, setDraft] = useState(c.code);
  const commit = () => {
    const next = draft.trim().toUpperCase();
    if (next === c.code) return setDraft(c.code);
    if (!next) {
      toast("A code needs at least one letter.");
      return setDraft(c.code);
    }
    if (all.some((x) => x.id !== c.id && x.code === next)) {
      toast(`${next} already exists.`);
      return setDraft(c.code);
    }
    actions.renameCode(c.id, next);
    setDraft(next);
  };
  const update = (p: Partial<CodeDef>) =>
    actions.setCodes(all.map((x) => (x.id === c.id ? { ...x, ...p } : x)));
  return (
    <div className="space-y-2 rounded-xl bg-muted/60 p-2">
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value.toUpperCase().slice(0, 5))}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
          aria-label="Code"
          className={cn(inputBase, "w-20 shrink-0 font-mono font-semibold")}
        />
        <input
          value={c.label}
          onChange={(e) => update({ label: e.target.value })}
          aria-label="Meaning"
          className={inputBase}
        />
        <button
          type="button"
          aria-label={`Delete ${c.code}`}
          onClick={() => actions.setCodes(all.filter((x) => x.id !== c.id))}
          className="grid size-11 shrink-0 place-items-center text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
      <div className="flex gap-1.5">
        {COLORS.map((col) => (
          <button
            key={col}
            type="button"
            aria-label={`${col} color`}
            aria-pressed={c.color === col}
            onClick={() => update({ color: col })}
            className={cn(
              "h-8 flex-1 rounded-lg text-[11px] font-semibold capitalize ring-1 ring-inset",
              chipColor[col],
              c.color === col && "ring-2 ring-current",
            )}
          >
            {col}
          </button>
        ))}
      </div>
    </div>
  );
}

function CodeEditor() {
  const s = useSpider();
  const addCode = () => {
    let n = 1;
    while (s.codes.some((c) => c.code === `NEW${n}`)) n++;
    actions.setCodes([...s.codes, { id: uid(), code: `NEW${n}`, label: "meaning", color: "ink" }]);
  };
  return (
    <div className="space-y-2 px-2 pb-1">
      {s.codes.map((c) => (
        <CodeRow key={c.id} c={c} all={s.codes} />
      ))}
      <button
        type="button"
        onClick={addCode}
        className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-primary/40 text-sm font-medium text-primary"
      >
        <Plus className="size-4" />
        Add code
      </button>
    </div>
  );
}

function MantraEditor() {
  const { mantra } = useSpider();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <SheetCard title="Mantra">
      <div className="px-2 pb-2">
        <textarea
          value={draft ?? mantra}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Mantra"
          rows={3}
          className="w-full resize-none rounded-xl border border-input bg-card px-3.5 py-3 text-[17px] font-semibold leading-snug tracking-tight focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10"
        />
        {draft !== null && draft.trim() !== mantra && draft.trim() !== "" && (
          <button
            type="button"
            onClick={() => {
              actions.setMantra(draft.trim());
              setDraft(null);
              toast("Mantra pinned.");
            }}
            className="fade-up mt-2 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground"
          >
            Pin it
          </button>
        )}
      </div>
    </SheetCard>
  );
}
