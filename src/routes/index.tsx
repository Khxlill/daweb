import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";
import { Check, GripVertical, Phone, Pin, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { actions, useSpider } from "@/lib/spider/store";
import { MAX_IMPORTANT, importantSlotsLeft, lockedIn, mattersToMe, webTasks } from "@/lib/spider/rules";
import type { Energy, Mission, Task } from "@/lib/spider/types";
import { Bangs, CodeChip, Countdown, EmptyWeb, EnergyIcon, SheetCard, Stone, Struck } from "@/components/spider/bits";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Today · Spider Web" },
      { name: "description", content: "Today's web: locked-in deadlines, what matters to me, and the order for the day." },
      { property: "og:title", content: "Today · Spider Web" },
      { property: "og:description", content: "Today's web: locked-in deadlines, what matters to me, and the order for the day." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Today,
});

type EnergyFilter = Energy | "all";

function Today() {
  const s = useSpider();
  const [energy, setEnergy] = useState<EnergyFilter>("all");
  const locked = lockedIn(s.tasks);
  const matters = mattersToMe(s.tasks);
  const web = webTasks(s.tasks);
  const slots = importantSlotsLeft(s.tasks);

  return (
    <div className="space-y-5 pt-3">
      <figure className="relative px-2 pb-1 pt-3">
        <Pin aria-hidden className="absolute -top-0.5 left-1 size-4 -rotate-12 text-important" strokeWidth={1.8} />
        <blockquote className="font-hand text-[1.6rem] leading-snug text-primary">{s.mantra}</blockquote>
        <figcaption className="mt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Small checkpoints / setups for completion
        </figcaption>
      </figure>

      <SheetCard title="Locked in" aside={<span className="text-xs text-muted-foreground">{locked.filter((t) => t.status === "open").length} open</span>}>
        {locked.length === 0 ? (
          <EmptyWeb>No deadlines today.</EmptyWeb>
        ) : (
          <ul className="divide-y divide-rule">
            {locked.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => actions.toggleTask(t.id)} aria-pressed={t.status === "done"} className="grid min-h-12 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 text-left">
                  <span className="flex min-w-0 items-center gap-2">
                    <CodeChip code={t.code} className="shrink-0" />
                    <Struck done={t.status === "done"} className="truncate font-hand text-lg">{t.title}</Struck>
                  </span>
                  <Countdown deadline={t.deadline ?? ""} done={t.status === "done"} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </SheetCard>

      <SheetCard
        title="Matters to me"
        aside={<span className="text-xs text-muted-foreground"><span className="font-semibold text-important">{MAX_IMPORTANT - slots}</span> of {MAX_IMPORTANT}</span>}
      >
        {matters.length === 0 ? (
          <EmptyWeb>Nothing marked "!" yet.</EmptyWeb>
        ) : (
          <ul className="divide-y divide-rule">
            {matters.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => actions.toggleTask(t.id)} aria-pressed={t.status === "done"} className="grid min-h-12 w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-3 py-2.5 text-left">
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <CodeChip code={t.code} />
                      <Bangs n={t.importance} />
                    </span>
                    <Struck done={t.status === "done"} className="mt-0.5 font-hand text-lg">{t.title}</Struck>
                    <Stone text={t.nextStone} done={t.status === "done"} />
                  </span>
                  {t.deadline && <Countdown deadline={t.deadline} done={t.status === "done"} />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </SheetCard>

      <EnergyPicker value={energy} onChange={setEnergy} />

      <SheetCard
        title="The web"
        aside={<Link to="/capture" className="-mr-2 flex h-11 items-center gap-1 rounded-full px-3 text-xs font-medium text-primary hover:bg-accent"><Plus className="size-4" />Add</Link>}
      >
        {web.length === 0 ? <EmptyWeb>Write out everything you have to do.</EmptyWeb> : <WebList tasks={web} energy={energy} />}
      </SheetCard>

      <SheetCard title="Waiting on">
        {s.waiting.length === 0 ? (
          <EmptyWeb>No follow-ups pending.</EmptyWeb>
        ) : (
          <ul className="divide-y divide-rule">
            {s.waiting.map((w) => (
              <li key={w.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 py-2.5">
                <div className="min-w-0">
                  <Struck done={w.done} className="font-hand text-lg">{w.title}</Struck>
                  <p className="font-hand text-[15px] text-muted-foreground">{w.note}</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-primary/8 px-2 py-1 text-xs font-medium text-primary">
                    <Phone className="size-3.5" strokeWidth={1.8} />
                    {w.callbackWindow}
                  </p>
                </div>
                <CheckButton checked={w.done} label={`Mark ${w.title} handled`} onClick={() => actions.toggleWaiting(w.id)} />
              </li>
            ))}
          </ul>
        )}
      </SheetCard>

      {s.missions.map((m) => <MissionCard key={m.id} mission={m} />)}
    </div>
  );
}

function EnergyPicker({ value, onChange }: { value: EnergyFilter; onChange: (e: EnergyFilter) => void }) {
  const opts: { v: EnergyFilter; label: string }[] = [
    { v: "high", label: "High" },
    { v: "medium", label: "Med" },
    { v: "low", label: "Low" },
    { v: "all", label: "All" },
  ];
  return (
    <div className="px-1">
      <p id="energy-label" className="mb-2 text-sm font-medium text-foreground">How's your energy?</p>
      <div role="radiogroup" aria-labelledby="energy-label" className="grid grid-cols-4 gap-1 rounded-2xl border border-border bg-card p-1 shadow-paper">
        {opts.map((o) => (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={value === o.v}
            onClick={() => onChange(o.v)}
            className={cn(
              "flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-medium transition-colors",
              value === o.v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent",
            )}
          >
            {o.v !== "all" && <EnergyIcon energy={o.v} className={cn("size-4", value === o.v ? "text-primary-foreground" : "")} />}
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function WebList({ tasks, energy }: { tasks: Task[]; energy: EnergyFilter }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = tasks.map((t) => t.id);
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    actions.reorderWeb(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  };
  return (
    <DndContext id="the-web" sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis, restrictToParentElement]} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol className="-ml-10">
          {tasks.map((t, i) => (
            <WebRow key={t.id} task={t} n={i + 1} dim={energy !== "all" && t.energy !== energy} match={energy !== "all" && t.energy === energy} />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

function WebRow({ task, n, dim, match }: { task: Task; n: number; dim: boolean; match: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const done = task.status === "done";
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "relative grid grid-cols-[1.75rem_minmax(0,1fr)_auto_auto] items-start gap-x-2 rounded-xl py-2 transition-[opacity,background-color,box-shadow] duration-300",
        isDragging && "z-10 bg-card shadow-paper ring-1 ring-primary/15",
        dim && !isDragging && "opacity-35",
        match && !isDragging && "bg-primary/6",
      )}
    >
      <span className="pt-[1.55rem] text-right text-sm font-semibold tabular-nums text-primary/70">{n}.</span>
      <button type="button" onClick={() => actions.toggleTask(task.id)} aria-pressed={done} className="min-h-11 min-w-0 pl-1 text-left">
        <span className="flex items-center gap-1.5"><CodeChip code={task.code} /></span>
        <Struck done={done} className="mt-0.5 font-hand text-lg leading-snug">{task.title}</Struck>
        <Stone text={task.nextStone} done={done} />
      </button>
      <span className="pt-6"><EnergyIcon energy={task.energy} /></span>
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${task.title}`}
        className="mt-3 grid h-11 w-8 cursor-grab touch-none place-items-center rounded-lg text-muted-foreground/60 hover:text-primary active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </button>
    </li>
  );
}

function CheckButton({ checked, label, onClick }: { checked: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={checked} className="grid size-11 shrink-0 place-items-center">
      <span className={cn("grid size-6 place-items-center rounded-md border transition-colors", checked ? "border-primary bg-primary text-primary-foreground" : "border-primary/40")}>
        {checked && <Check className="size-4" strokeWidth={2.2} />}
      </span>
    </button>
  );
}

function MissionCard({ mission }: { mission: Mission }) {
  const [text, setText] = useState("");
  const done = mission.items.filter((i) => i.done).length;
  return (
    <SheetCard title="Mission" aside={<span className="text-xs tabular-nums text-muted-foreground">{done}/{mission.items.length}</span>}>
      <div className="mb-1 flex items-center gap-2">
        <CodeChip code={mission.code} />
        <h3 className="font-hand text-xl text-primary">{mission.title}</h3>
      </div>
      <ul>
        {mission.items.map((i) => (
          <li key={i.id}>
            <button type="button" onClick={() => actions.toggleMissionItem(mission.id, i.id)} aria-pressed={i.done} className="-ml-2 flex min-h-11 w-full items-center gap-1 text-left">
              <span className="grid size-9 shrink-0 place-items-center">
                <span className={cn("grid size-5 place-items-center rounded-[5px] border transition-colors", i.done ? "border-primary bg-primary text-primary-foreground" : "border-primary/40")}>
                  {i.done && <Check className="size-3.5" strokeWidth={2.4} />}
                </span>
              </span>
              <Struck done={i.done} className="font-hand text-[17px]">{i.text}</Struck>
            </button>
          </li>
        ))}
      </ul>
      <form
        className="mt-1 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          actions.addMissionItem(mission.id, text.trim());
          setText("");
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="add a step…" aria-label={`Add a step to ${mission.title}`} className="h-11 min-w-0 flex-1 bg-transparent font-hand text-[17px] placeholder:text-muted-foreground/60 focus:outline-hidden" />
        <button type="submit" aria-label="Add step" className="grid size-11 place-items-center rounded-full text-primary hover:bg-accent"><Plus className="size-4" /></button>
      </form>
    </SheetCard>
  );
}
