import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { actions } from "@/lib/spider/store";
import { TaskForm } from "@/components/spider/TaskForm";
import { WaitingForm } from "@/components/spider/sheets";
import { pageHead } from "@/components/spider/meta";

export const Route = createFileRoute("/capture")({
  head: () =>
    pageHead("Capture", "Quickly add a task with its code, energy, importance and next stone."),
  component: Capture,
});

function Capture() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"task" | "waiting">("task");

  return (
    <div className="space-y-4 pt-4">
      <div className="flex items-center justify-between px-1">
        <h1 className="text-2xl font-semibold tracking-tight">Capture</h1>
        <div
          role="tablist"
          aria-label="What to capture"
          className="grid grid-cols-2 gap-0.5 rounded-xl bg-muted p-0.5 text-[13px] font-medium"
        >
          {(["task", "waiting"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={cn(
                "h-8 rounded-[10px] px-3 transition-all",
                mode === m ? "bg-card text-foreground shadow-card" : "text-muted-foreground",
              )}
            >
              {m === "task" ? "Task" : "Follow-up"}
            </button>
          ))}
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-card">
        {mode === "task" ? (
          <TaskForm
            key="task"
            autoFocus
            submitLabel="Add to the web"
            onSubmit={(t) => {
              actions.addTask(t);
              toast(
                t.deadline && t.importance === 0
                  ? "Locked in."
                  : t.importance > 0
                    ? "Added to Matters to me."
                    : "On the web.",
              );
              void navigate({ to: "/" });
            }}
          />
        ) : (
          <WaitingForm
            key="waiting"
            autoFocus
            submitLabel="Add to Waiting on"
            onSubmit={(w) => {
              actions.addWaiting(w);
              toast("Added to Waiting on.");
              void navigate({ to: "/" });
            }}
          />
        )}
      </section>
    </div>
  );
}
