import { useEffect, useState, type ReactNode } from "react";
import { format } from "date-fns";
import { BatteryFull, BatteryLow, BatteryMedium } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCountdown } from "@/lib/spider/rules";
import { useHydrated, useSpider } from "@/lib/spider/store";
import type { CodeColor, Energy } from "@/lib/spider/types";

export const chipColor: Record<CodeColor, string> = {
  purple: "bg-code-purple/10 text-code-purple border-code-purple/30",
  green: "bg-code-green/10 text-code-green border-code-green/30",
  teal: "bg-code-teal/10 text-code-teal border-code-teal/30",
  orange: "bg-code-orange/12 text-code-orange border-code-orange/35",
  ink: "bg-primary/8 text-primary border-primary/25",
};

export function CodeChip({ code, className }: { code: string | null; className?: string }) {
  const { codes } = useSpider();
  if (!code)
    return (
      <span className={cn("inline-flex h-5 items-center rounded-md border border-dashed border-muted-foreground/40 px-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground", className)}>
        no code
      </span>
    );
  const color = codes.find((c) => c.code === code)?.color ?? "ink";
  return (
    <span className={cn("inline-flex h-5 items-center rounded-md border px-1.5 text-[11px] font-semibold tracking-wide", chipColor[color], className)}>
      {code}
    </span>
  );
}

const energyIcon = { high: BatteryFull, medium: BatteryMedium, low: BatteryLow } as const;
export const energyLabel: Record<Energy, string> = { high: "High", medium: "Med", low: "Low" };

export function EnergyIcon({ energy, className }: { energy: Energy; className?: string }) {
  const Icon = energyIcon[energy];
  return <Icon aria-label={`${energyLabel[energy]} energy`} strokeWidth={1.6} className={cn("size-5 text-primary/70", className)} />;
}

export function Bangs({ n, className }: { n: number; className?: string }) {
  if (n <= 0) return null;
  return (
    <span aria-label={`importance ${n}`} className={cn("font-hand text-lg font-bold leading-none text-important", className)}>
      {"!".repeat(n)}
    </span>
  );
}

export function Struck({ done, children, className }: { done: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cn("relative inline-block transition-colors duration-300", done && "text-muted-foreground", className)}>
      {children}
      {done && (
        <svg aria-hidden className="pen-strike pointer-events-none absolute -inset-x-1 top-[55%] h-2.5 w-[calc(100%+0.5rem)] -translate-y-1/2 overflow-visible text-primary" viewBox="0 0 100 10" preserveAspectRatio="none">
          <path d="M1 6 C 18 3, 34 7.5, 52 5 S 82 3, 99 4.5" pathLength={1} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </span>
  );
}

/** The strand: a thin line from the task to its next stone. */
export function Stone({ text, done }: { text: string; done?: boolean }) {
  return (
    <span className={cn("relative mt-0.5 block pl-5", done && "opacity-50")}>
      <svg aria-hidden className="absolute -top-1.5 left-0.5 h-5 w-4 text-primary/45" viewBox="0 0 16 20" fill="none">
        <path d="M2 0 C 2 8, 4 12.5, 11.5 12.5" stroke="currentColor" strokeWidth={1} />
        <circle cx={13} cy={12.5} r={1.8} fill="currentColor" />
      </svg>
      <span className="font-hand text-[15px] leading-snug text-muted-foreground">{text}</span>
    </span>
  );
}

export function SheetCard({ title, aside, children, className, bodyClassName }: { title: string; aside?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <section className={cn("paper overflow-hidden rounded-2xl border border-border shadow-paper", className)}>
      <header className="flex min-h-12 items-center justify-between gap-3 pl-12 pr-4 pt-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">{title}</h2>
        {aside}
      </header>
      <div className={cn("pb-3 pl-12 pr-3", bodyClassName)}>{children}</div>
    </section>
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
  const date = format(new Date(deadline), "MMM d, h:mm a");
  const cd = hydrated && now ? formatCountdown(deadline, now) : null;
  return (
    <span className="flex flex-col items-end text-right">
      <span className={cn("text-xs font-semibold tabular-nums", done ? "text-muted-foreground" : cd?.soon ? "text-destructive" : "text-primary")}>
        {done ? "done" : (cd?.label ?? " ")}
      </span>
      <span className="text-[11px] text-muted-foreground">{date}</span>
    </span>
  );
}

export function WebPattern({ className }: { className?: string }) {
  const rings = [18, 36, 54, 72];
  const spokes = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  const pt = (r: number, a: number) => `${80 + r * Math.cos(a)},${80 + r * Math.sin(a)}`;
  return (
    <svg aria-hidden viewBox="0 0 160 160" className={cn("text-primary/15", className)} fill="none" stroke="currentColor" strokeWidth={0.8}>
      {spokes.map((a) => <line key={a} x1={80} y1={80} x2={80 + 78 * Math.cos(a)} y2={80 + 78 * Math.sin(a)} />)}
      {rings.map((r) => <polygon key={r} points={spokes.map((a) => pt(r, a)).join(" ")} />)}
    </svg>
  );
}

export function EmptyWeb({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-28 items-center justify-center py-4">
      <WebPattern className="absolute size-28" />
      <p className="relative text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
