import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { actions, uid, useSpider } from "@/lib/spider/store";
import type { CodeColor } from "@/lib/spider/types";
import { Bangs, CodeChip, EnergyIcon, SheetCard, chipColor } from "@/components/spider/bits";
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
    <div className="space-y-5 pt-3">
      <h1 className="px-1 text-2xl font-semibold tracking-tight text-primary">Key</h1>

      <SheetCard title="Codes" aside={<button type="button" onClick={() => setEditing(!editing)} className="-mr-2 h-11 rounded-full px-3 text-xs font-medium text-primary hover:bg-accent">{editing ? "Done" : "Edit"}</button>}>
        {editing ? <CodeEditor /> : (
          <dl className="divide-y divide-rule">
            {groups.map((g) => (
              <div key={g} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                <dd className="flex flex-wrap gap-1.5">{s.codes.filter((c) => c.label === g).map((c) => <CodeChip key={c.id} code={c.code} />)}</dd>
                <dt className="text-right text-sm text-muted-foreground">{g}</dt>
              </div>
            ))}
          </dl>
        )}
      </SheetCard>

      <SheetCard title="Marks">
        <dl className="divide-y divide-rule text-sm">
          <div className="flex items-center justify-between py-2.5"><dt className="flex gap-3"><Bangs n={1} /><Bangs n={2} /><Bangs n={3} /></dt><dd className="text-muted-foreground">important to me, not urgent</dd></div>
          {(["high", "medium", "low"] as const).map((e) => (
            <div key={e} className="flex items-center justify-between py-2.5"><dt className="flex items-center gap-2"><EnergyIcon energy={e} /><span className="capitalize">{e}</span></dt><dd className="text-muted-foreground">energy</dd></div>
          ))}
        </dl>
      </SheetCard>

      <SheetCard title="Rules">
        <ol className="space-y-2 py-1">
          {RULES.map((r, i) => (
            <li key={r} className="-ml-9 grid grid-cols-[1.75rem_minmax(0,1fr)] gap-3 text-sm leading-relaxed">
              <span className="text-right font-semibold tabular-nums text-primary/70">{i + 1}.</span>{r}
            </li>
          ))}
        </ol>
        <p className="mt-3 font-hand text-lg text-primary">Small checkpoints / setups for completion.</p>
      </SheetCard>

      <MantraEditor />
    </div>
  );
}

function CodeEditor() {
  const s = useSpider();
  const update = (id: string, p: Partial<{ code: string; label: string; color: CodeColor }>) =>
    actions.setCodes(s.codes.map((c) => (c.id === id ? { ...c, ...p } : c)));
  return (
    <div className="space-y-3 py-1">
      {s.codes.map((c) => (
        <div key={c.id} className="space-y-1.5 rounded-xl border border-border bg-background/60 p-2">
          <div className="grid grid-cols-[5rem_minmax(0,1fr)_auto] gap-2">
            <input value={c.code} onChange={(e) => update(c.id, { code: e.target.value.toUpperCase().slice(0, 5) })} aria-label="Code" className="h-11 rounded-lg border border-border bg-card px-2 text-sm font-semibold" />
            <input value={c.label} onChange={(e) => update(c.id, { label: e.target.value })} aria-label="Meaning" className="h-11 min-w-0 rounded-lg border border-border bg-card px-2 text-sm" />
            <button type="button" aria-label={`Delete ${c.code}`} onClick={() => actions.setCodes(s.codes.filter((x) => x.id !== c.id))} className="grid size-11 place-items-center text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
          </div>
          <div className="flex gap-1.5">
            {COLORS.map((col) => (
              <button key={col} type="button" aria-label={`${col} color`} aria-pressed={c.color === col} onClick={() => update(c.id, { color: col })} className={cn("h-8 flex-1 rounded-md border text-[11px] font-semibold capitalize", chipColor[col], c.color === col && "ring-2 ring-ring/50")}>{col}</button>
            ))}
          </div>
        </div>
      ))}
      <button type="button" onClick={() => actions.setCodes([...s.codes, { id: uid(), code: "NEW", label: "meaning", color: "ink" }])} className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-primary/40 text-sm font-medium text-primary"><Plus className="size-4" />Add code</button>
    </div>
  );
}

function MantraEditor() {
  const { mantra } = useSpider();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <SheetCard title="Mantra">
      <textarea value={draft ?? mantra} onChange={(e) => setDraft(e.target.value)} aria-label="Mantra" rows={3} className="w-full resize-none bg-transparent font-hand text-xl leading-8 text-primary focus:outline-hidden" />
      {draft !== null && draft !== mantra && (
        <button type="button" onClick={() => { actions.setMantra(draft.trim()); setDraft(null); toast("Mantra pinned."); }} className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">Pin it</button>
      )}
    </SheetCard>
  );
}
