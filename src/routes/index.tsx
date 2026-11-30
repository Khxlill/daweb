import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";
import { ArrowRight, Check, GripVertical, Phone, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { actions, useSpider } from "@/lib/spider/store";
import {
  MAX_IMPORTANT,
  dayKey,
  importantSlotsLeft,
  lockedIn,
  mattersToMe,
  webTasks,
} from "@/lib/spider/rules";
import type { Energy, Mission, Task } from "@/lib/spider/types";
import {
  Bangs,
  CheckRing,
  CodeChip,
  Countdown,
  EmptyWeb,
  EnergyIcon,
  Muted,
  SheetCard,
  Stone,
  Struck,
} from "@/components/spider/bits";
import { TaskSheet, WaitingSheet } from "@/components/spider/sheets";
import { pageHead } from "@/components/spider/meta";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Today",
      "Today's web: locked-in deadlines, what matters to me, and the order for the day.",
    ),
  component: Today,
});

type EnergyFilter = Energy | "all";

function Today() {
  const s = useSpider();
  const [energy, setEnergy] = useState<EnergyFilter>("all");
  const [editing, setEditing] = useState<string | null>(null);
  const [editingWaiting, setEditingWaiting] = useState<string | null>(null);
  const locked = lockedIn(s.tasks);
  const matters = mattersToMe(s.tasks);
  const web = webTasks(s.tasks);
  const slots = importantSlotsLeft(s.tasks);
  const today = dayKey(new Date());
  const sundayDue = new Date().getDay() === 0 && s.weekStarted !== today;

  return (
    <div className="space-y-4 pt-2">
      <figure className="px-1 pb-2 pt-3">
        <blockquote className="text-balance text-[22px] font-semibold leading-[1.25] tracking-tight text-foreground">
          {s.mantra}
        </blockquote>
        <figcaption className="mt-2.5 flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          <span aria-hidden className="h-px w-4 shrink-0 bg-important" />
          Small checkpoints / setups for completion
        </figcaption>
      </figure>

      {sundayDue && (
        <Link
          to="/back"
          className="fade-up flex items-center justify-between gap-3 rounded-2xl bg-primary px-4 py-3.5 text-primary-foreground shadow-card"
        >
          <span>
            <span className="block text-sm font-semibold">It's Sunday</span>
            <span className="block text-xs opacity-80">
              Rewrite your open items onto a fresh week.
            </span>
          </span>
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      )}

      <SheetCard
        title="Locked in"
        aside={<Muted>{locked.filter((t) => t.status === "open").length} open</Muted>}
      >
        {locked.length === 0 ? (
          <EmptyWeb>No deadlines today.</EmptyWeb>
        ) : (
          <ul className="divide-y divide-border">
            {locked.map((t) => (
              <li key={t.id} className="flex items-center gap-1">
                <CheckRing
                  done={t.status === "done"}
                  label={`Complete ${t.title}`}
                  onClick={() => actions.toggleTask(t.id)}
                />
                <button
                  type="button"
                  onClick={() => setEditing(t.id)}
                  className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2 pr-2 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <CodeChip code={t.code} />
                    <span className="mt-1 block truncate text-[15px] font-medium leading-snug">
                      <Struck done={t.status === "done"}>{t.title}</Struck>
                    </span>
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
        aside={
          <Muted>
            <span className="text-important">{MAX_IMPORTANT - slots}</span> of {MAX_IMPORTANT}
          </Muted>
        }
      >
        {matters.length === 0 ? (
          <EmptyWeb>Nothing marked "!" yet.</EmptyWeb>
        ) : (
          <ul className="divide-y divide-border">
            {matters.map((t) => (
              <li key={t.id} className="flex items-start gap-1">
                <CheckRing
                  done={t.status === "done"}
                  label={`Complete ${t.title}`}
                  onClick={() => actions.toggleTask(t.id)}
                  className="mt-1.5"
                />
                <button
                  type="button"
                  onClick={() => setEditing(t.id)}
                  className="flex min-w-0 flex-1 items-start gap-3 py-3 pr-2 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <CodeChip code={t.code} />
                      <Bangs n={t.importance} />
                    </span>
                    <span className="mt-1 block text-[15px] font-medium leading-snug">
                      <Struck done={t.status === "done"}>{t.title}</Struck>
                    </span>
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
        aside={
          <Link
            to="/capture"
            className="-mr-2 flex h-9 items-center gap-1 rounded-full px-3 text-xs font-semibold text-primary hover:bg-accent"
          >
            <Plus className="size-3.5" strokeWidth={2.4} />
            Add
          </Link>
        }
      >
        {web.length === 0 ? (
          <EmptyWeb>Write out everything you have to do.</EmptyWeb>
        ) : (
          <WebList tasks={web} energy={energy} onEdit={setEditing} />
        )}
      </SheetCard>

      <SheetCard
        title="Waiting on"
        aside={<Muted>{s.waiting.filter((w) => !w.done).length} open</Muted>}
      >
        {s.waiting.length === 0 ? (
          <EmptyWeb>No follow-ups pending.</EmptyWeb>
        ) : (
          <ul className="divide-y divide-border">
            {s.waiting.map((w) => (
              <li key={w.id} className="flex items-start gap-1">
                <CheckRing
                  done={w.done}
                  label={`Mark ${w.title} handled`}
                  onClick={() => actions.toggleWaiting(w.id)}
                  className="mt-1"
                />
                <button
                  type="button"
                  onClick={() => setEditingWaiting(w.id)}
                  className="min-w-0 flex-1 py-3 pr-2 text-left"
                >
                  <span className="block text-[15px] font-medium leading-snug">
                    <Struck done={w.done}>{w.title}</Struck>
                  </span>
                  {w.note && (
                    <span className="mt-0.5 block text-[13px] text-muted-foreground">{w.note}</span>
                  )}
                  {w.callbackWindow && (
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-primary/8 px-2 py-1 text-xs font-medium text-primary">
                      <Phone className="size-3" strokeWidth={2} />
                      {w.callbackWindow}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </SheetCard>

      {s.missions.map((m) => (
        <MissionCard key={m.id} mission={m} />
      ))}

      <TaskSheet taskId={editing} onClose={() => setEditing(null)} />
      <WaitingSheet itemId={editingWaiting} onClose={() => setEditingWaiting(null)} />
    </div>
  );
}

function EnergyPicker({
  value,
  onChange,
}: {
  value: EnergyFilter;
  onChange: (e: EnergyFilter) => void;
}) {
  const opts: { v: EnergyFilter; label: string }[] = [
    { v: "high", label: "High" },
    { v: "medium", label: "Med" },
    { v: "low", label: "Low" },
    { v: "all", label: "All" },
  ];
  return (
    <div className="px-1">
      <p id="energy-label" className="mb-2 text-[13px] font-medium text-muted-foreground">
        How's your energy?
      </p>
      <div
        role="radiogroup"
        aria-labelledby="energy-label"
        className="grid grid-cols-4 gap-0.5 rounded-xl bg-muted p-0.5"
      >
        {opts.map((o) => (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={value === o.v}
            onClick={() => onChange(o.v)}
            className={cn(
              "flex h-9 items-center justify-center gap-1 rounded-[10px] text-[13px] font-medium transition-all",
              value === o.v ? "bg-card text-foreground shadow-card" : "text-muted-foreground",
            )}
          >
            {o.v !== "all" && (
              <EnergyIcon
                energy={o.v}
                className={cn("size-3.5", value === o.v && "text-primary")}
              />
            )}
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function WebList({
  tasks,
  energy,
  onEdit,
}: {
  tasks: Task[];
  energy: EnergyFilter;
  onEdit: (id: string) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = tasks.map((t) => t.id);
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    actions.reorderWeb(
      arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))),
    );
  };
  return (
    <DndContext
      id="the-web"
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol>
          {tasks.map((t, i) => (
            <WebRow
              key={t.id}
              task={t}
              n={i + 1}
              dim={energy !== "all" && t.energy !== energy}
              match={energy !== "all" && t.energy === energy}
              onEdit={onEdit}
            />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

function WebRow({
  task,
  n,
  dim,
  match,
  onEdit,
}: {
  task: Task;
  n: number;
  dim: boolean;
  match: boolean;
  onEdit: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });
  const done = task.status === "done";
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "relative flex items-start gap-1 rounded-xl transition-[opacity,background-color,box-shadow] duration-300",
        isDragging && "z-10 bg-card shadow-lift ring-1 ring-border",
        dim && !isDragging && "opacity-35",
        match && !isDragging && "bg-primary/[0.06]",
      )}
    >
      <CheckRing
        done={done}
        n={n}
        label={`Complete ${task.title}`}
        onClick={() => actions.toggleTask(task.id)}
        className="mt-1.5"
      />
      <button
        type="button"
        onClick={() => onEdit(task.id)}
        className="min-w-0 flex-1 py-3 text-left"
      >
        <CodeChip code={task.code} />
        <span className="mt-1 block text-[15px] font-medium leading-snug">
          <Struck done={done}>{task.title}</Struck>
        </span>
        <Stone text={task.nextStone} done={done} />
      </button>
      <span className="pt-[1.15rem]">
        <EnergyIcon energy={task.energy} />
      </span>
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${task.title}`}
        className="mt-2.5 grid h-11 w-8 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-subtle hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </button>
    </li>
  );
}

function MissionCard({ mission }: { mission: Mission }) {
  const [text, setText] = useState("");
  const done = mission.items.filter((i) => i.done).length;
  const pct = mission.items.length ? (done / mission.items.length) * 100 : 0;
  return (
    <SheetCard
      title="Mission"
      aside={
        <Muted>
          {done}/{mission.items.length}
        </Muted>
      }
    >
      <div className="flex items-center gap-2 px-2 pb-2">
        <CodeChip code={mission.code} />
        <h3 className="text-[17px] font-semibold tracking-tight">{mission.title}</h3>
      </div>
      <div className="mx-2 mb-2 h-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <ul>
        {mission.items.map((i) => (
          <li key={i.id} className="group flex items-center">
            <button
              type="button"
              onClick={() => actions.toggleMissionItem(mission.id, i.id)}
              aria-pressed={i.done}
              className="flex min-h-11 min-w-0 flex-1 items-center gap-1 text-left"
            >
              <span className="grid size-10 shrink-0 place-items-center">
                <span
                  className={cn(
                    "grid size-[18px] place-items-center rounded-[6px] border transition-colors",
                    i.done
                      ? "tick-pop border-primary bg-primary text-primary-foreground"
                      : "border-primary/35",
                  )}
                >
                  {i.done && <Check className="size-3" strokeWidth={3} />}
                </span>
              </span>
              <span className="text-[14px]">
                <Struck done={i.done}>{i.text}</Struck>
              </span>
            </button>
            <button
              type="button"
              onClick={() => actions.deleteMissionItem(mission.id, i.id)}
              aria-label={`Remove step: ${i.text}`}
              className="grid size-10 shrink-0 place-items-center text-subtle opacity-60 hover:text-destructive hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>
      <form
        className="flex items-center gap-1 pl-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          actions.addMissionItem(mission.id, text.trim());
          setText("");
        }}
      >
        <Plus className="mx-[11px] size-4 shrink-0 text-subtle" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a step"
          aria-label={`Add a step to ${mission.title}`}
          className="h-11 min-w-0 flex-1 bg-transparent text-[14px] placeholder:text-subtle focus:outline-none"
        />
      </form>
    </SheetCard>
  );
}
