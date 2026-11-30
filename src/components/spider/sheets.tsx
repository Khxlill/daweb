import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { RotateCcw, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { actions, useSpider } from "@/lib/spider/store";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { TaskForm } from "./TaskForm";
import { fieldLabel, inputBase } from "./bits";

/** Two-tap delete: first tap arms it, second tap deletes. */
function DeleteButton({ label, onDelete }: { label: string; onDelete: () => void }) {
  const [armed, setArmed] = useState(false);
  return (
    <button
      type="button"
      onClick={() => (armed ? onDelete() : setArmed(true))}
      onBlur={() => setArmed(false)}
      className={cn(
        "flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors",
        armed
          ? "bg-destructive text-destructive-foreground"
          : "text-destructive hover:bg-destructive/10",
      )}
    >
      <Trash2 className="size-4" />
      {armed ? "Tap again to delete" : label}
    </button>
  );
}

export function TaskSheet({ taskId, onClose }: { taskId: string | null; onClose: () => void }) {
  const { tasks } = useSpider();
  const task = tasks.find((t) => t.id === taskId) ?? null;
  return (
    <Drawer open={!!task} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent>
        {task && (
          <>
            <DrawerHeader>
              <DrawerTitle>Edit task</DrawerTitle>
              <button
                type="button"
                onClick={() => {
                  actions.toggleTask(task.id);
                  onClose();
                }}
                className="flex h-9 items-center gap-1.5 rounded-full bg-muted px-3 text-xs font-medium text-foreground"
              >
                {task.status === "done" ? (
                  <>
                    <RotateCcw className="size-3.5" />
                    Reopen
                  </>
                ) : (
                  "Mark done"
                )}
              </button>
            </DrawerHeader>
            <DrawerDescription className="sr-only">
              Change the task, its next stone, code, energy, importance or deadline.
            </DrawerDescription>
            <div className="overflow-y-auto px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)]">
              <TaskForm
                key={task.id}
                initial={task}
                excludeId={task.id}
                submitLabel="Save"
                onSubmit={(fields) => {
                  actions.updateTask(task.id, fields);
                  toast("Saved.");
                  onClose();
                }}
                footer={
                  <DeleteButton
                    label="Delete task"
                    onDelete={() => {
                      actions.deleteTask(task.id);
                      toast("Task deleted.");
                      onClose();
                    }}
                  />
                }
              />
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}

export function WaitingForm({
  initial,
  submitLabel,
  onSubmit,
  autoFocus,
}: {
  initial?: { title: string; note: string; callbackWindow: string };
  submitLabel: string;
  onSubmit: (w: { title: string; note: string; callbackWindow: string }) => void;
  autoFocus?: boolean;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [windowText, setWindowText] = useState(initial?.callbackWindow ?? "");
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError("What are you waiting on?");
    onSubmit({ title: title.trim(), note: note.trim(), callbackWindow: windowText.trim() });
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      <input
        autoFocus={autoFocus}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="What you're waiting on"
        placeholder="What are you waiting on?"
        className="h-12 w-full bg-transparent text-xl font-semibold tracking-tight placeholder:font-medium placeholder:text-subtle focus:outline-none"
      />
      <div className="space-y-2">
        <label htmlFor="w-note" className={fieldLabel}>
          Note
        </label>
        <input
          id="w-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. left voicemail"
          className={inputBase}
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="w-window" className={fieldLabel}>
          Callback window
        </label>
        <input
          id="w-window"
          value={windowText}
          onChange={(e) => setWindowText(e.target.value)}
          placeholder="e.g. call back Mon 9am–6pm"
          className={inputBase}
        />
      </div>
      {error && (
        <p
          role="alert"
          className="fade-up rounded-xl bg-important/10 px-4 py-3 text-sm font-medium"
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
    </form>
  );
}

export function WaitingSheet({ itemId, onClose }: { itemId: string | null; onClose: () => void }) {
  const { waiting } = useSpider();
  const item = waiting.find((w) => w.id === itemId) ?? null;
  return (
    <Drawer open={!!item} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent>
        {item && (
          <>
            <DrawerHeader>
              <DrawerTitle>Edit follow-up</DrawerTitle>
            </DrawerHeader>
            <DrawerDescription className="sr-only">
              Change or delete this follow-up.
            </DrawerDescription>
            <div className="space-y-2 overflow-y-auto px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)]">
              <WaitingForm
                key={item.id}
                initial={item}
                submitLabel="Save"
                onSubmit={(w) => {
                  actions.updateWaiting(item.id, w);
                  toast("Saved.");
                  onClose();
                }}
              />
              <DeleteButton
                label="Delete follow-up"
                onDelete={() => {
                  actions.deleteWaiting(item.id);
                  toast("Follow-up deleted.");
                  onClose();
                }}
              />
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}
