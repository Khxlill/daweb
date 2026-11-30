import { useEffect, useState, type ReactNode } from "react";
import { format } from "date-fns";
import { BatteryFull, BatteryLow, BatteryMedium, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCountdown } from "@/lib/spider/rules";
import { useHydrated, useSpider } from "@/lib/spider/store";
import type { CodeColor, Energy } from "@/lib/spider/types";

export const chipColor: Record<CodeColor, string> = {
  purple: "bg-code-purple/12 text-code-purple ring-code-purple/20",
  green: "bg-code-green/12 text-code-green ring-code-green/20",
  teal: "bg-code-teal/12 text-code-teal ring-code-teal/20",
  orange: "bg-code-orange/14 text-code-orange ring-code-orange/25",
  ink: "bg-primary/10 text-primary ring-primary/20",
};

export function CodeChip({ code, className }: { code: string | null; className?: string }) {
  const { codes } = useSpider();
  if (!code)
    return (
      <span
        className={cn(
          "inline-flex h-5 items-center rounded-md px-1.5 text-[10px] font-medium uppercase tracking-wider text-subtle ring-1 ring-inset ring-border",
          className,
        )}
      >
        no code
      </span>
    );
  const color = codes.find((c) => c.code === code)?.color ?? "ink";
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-md px-1.5 font-mono text-[10.5px] font-semibold tracking-wide ring-1 ring-inset",
        chipColor[color],
        className,
      )}
    >
      {code}
    </span>
  );
}

const energyIcon = { high: BatteryFull, medium: BatteryMedium, low: BatteryLow } as const;
export const energyLabel: Record<Energy, string> = { high: "High", medium: "Med", low: "Low" };

export function EnergyIcon({ energy, className }: { energy: Energy; className?: string }) {
  const Icon = energyIcon[energy];
  return (
    <Icon
      role="img"
      aria-label={`${energyLabel[energy]} energy`}
      strokeWidth={1.6}
      className={cn("size-[18px] text-subtle", className)}
    />
  );
}

export function Bangs({ n, className }: { n: number; className?: string }) {
  if (n <= 0) return null;
  return (
    <span
      aria-label={`importance ${n}`}
      className={cn("text-sm font-bold leading-none tracking-tight text-important", className)}
    >
      {"!".repeat(n)}
    </span>
  );
}

/** Title text that gets a clean animated strike when done. */
export function Struck({
  done,
  children,
  className,
}: {
  done: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline transition-colors duration-300",
        done && "text-muted-foreground",
        className,
      )}
    >
      <span className="relative">
        {children}
        {done && (
          <span
            aria-hidden
            className="strike-line pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-px rounded-full bg-current opacity-70"
          />
        )}
      </span>
    </span>
  );
}

/** The strand: a thin line from the task down to its next stone. */
export function Stone({ text, done }: { text: string; done?: boolean }) {
  if (!text) return null;
  return (
    <span className={cn("relative mt-1 flex items-start gap-1.5 pl-1", done && "opacity-50")}>
      <svg
        aria-hidden
        className="mt-[-3px] h-4 w-3 shrink-0 text-primary/35"
        viewBox="0 0 12 16"
        fill="none"
      >
        <path
          d="M1.5 0 V6 Q1.5 10.5 6 10.5 H8"
          stroke="currentColor"
          strokeWidth={1.2}
          strokeLinecap="round"
        />
        <circle cx={9.75} cy={10.5} r={1.75} fill="currentColor" />
      </svg>
      <span className="text-[13px] leading-snug text-muted-foreground">{text}</span>
    </span>
  );
}

/** Round check button. Shows the order number until it's done. */
export function CheckRing({
  done,
  n,
  label,
  onClick,
  className,
}: {
  done: boolean;
  n?: number;
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={done}
      className={cn("group grid size-11 shrink-0 place-items-center", className)}
    >
      <span
        key={done ? "d" : "o"}
        className={cn(
          "grid size-7 place-items-center rounded-full border text-[12px] font-semibold tabular-nums transition-colors",
          done
            ? "tick-pop border-primary bg-primary text-primary-foreground"
            : "border-primary/30 text-primary group-hover:border-primary/60 group-active:bg-primary/10",
        )}
      >
        {done ? <Check className="size-4" strokeWidth={2.6} /> : n}
      </span>
    </button>
  );
}

export function SheetCard({
  title,
  aside,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card shadow-card",
        className,
      )}
    >
      <header className="flex min-h-11 items-center justify-between gap-3 px-4 pt-2.5">
        <h2 className="text-[13px] font-semibold tracking-tight text-foreground">{title}</h2>
        {aside}
      </header>
      <div className={cn("px-2 pb-2", bodyClassName)}>{children}</div>
    </section>
  );
}

export function Muted({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("text-xs font-medium tabular-nums text-muted-foreground", className)}>
      {children}
    </span>
  );
}

export function Countdown({ deadline, done }: { deadline: string; done: boolean }) {
  const hydrated = useHydrated();
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(i);
  }, []);
  const date = format(new Date(deadline), "EEE MMM d · h:mm a");
  const cd = hydrated && now ? formatCountdown(deadline, now) : null;
  return (
    <span className="flex shrink-0 flex-col items-end text-right">
      <span
        className={cn(
          "rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums",
          done
            ? "text-muted-foreground"
            : cd?.soon
              ? "bg-destructive/10 text-destructive"
              : "bg-primary/8 text-primary",
        )}
      >
        {done ? "done" : (cd?.label ?? " ")}
      </span>
      <span className="mt-1 text-[11px] text-muted-foreground">{date}</span>
    </span>
  );
}

export function WebPattern({ className }: { className?: string }) {
  const rings = [18, 36, 54, 72];
  const spokes = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  const pt = (r: number, a: number) => `${80 + r * Math.cos(a)},${80 + r * Math.sin(a)}`;
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 160"
      className={cn("text-primary/12", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
    >
      {spokes.map((a) => (
        <line key={a} x1={80} y1={80} x2={80 + 78 * Math.cos(a)} y2={80 + 78 * Math.sin(a)} />
      ))}
      {rings.map((r) => (
        <polygon key={r} points={spokes.map((a) => pt(r, a)).join(" ")} />
      ))}
    </svg>
  );
}

export function EmptyWeb({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-24 items-center justify-center overflow-hidden py-4">
      <WebPattern className="absolute size-32" />
      <p className="relative text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

/** Small uppercase label for form fields. */
export const fieldLabel =
  "text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground";
export const inputBase =
  "h-11 w-full rounded-xl border border-input bg-card px-3.5 text-[15px] text-foreground placeholder:text-subtle transition-shadow focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10";
