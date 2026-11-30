import { useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { KeyRound, Moon, NotebookText, PenLine, Sun, Waypoints } from "lucide-react";
import { actions, hydrate, useSpider } from "@/lib/spider/store";
import { WebPattern } from "./bits";

const tabs = [
  { to: "/", label: "Today", icon: Waypoints },
  { to: "/capture", label: "Capture", icon: PenLine },
  { to: "/back", label: "Back page", icon: NotebookText },
  { to: "/key", label: "Key", icon: KeyRound },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { night } = useSpider();
  useEffect(() => hydrate(), []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", night);
  }, [night]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pb-1 pt-5">
        <div className="flex items-center gap-2">
          <WebPattern className="size-7 text-primary/70" />
          <span className="text-sm font-semibold tracking-tight text-primary">Spider Web</span>
        </div>
        <button
          type="button"
          onClick={() => actions.setNight(!night)}
          aria-label={night ? "Switch to day page" : "Switch to Night page"}
          className="flex h-11 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          {night ? <Sun className="size-4" strokeWidth={1.6} /> : <Moon className="size-4" strokeWidth={1.6} />}
          {night ? "Day page" : "Night page"}
        </button>
      </header>
      <main className="mx-auto max-w-md px-4 pb-32">{children}</main>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-md">
        <ul className="mx-auto grid max-w-md grid-cols-4 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1.5">
          {tabs.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact: true }}
                className="group flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-muted-foreground transition-colors data-[status=active]:text-primary"
              >
                <Icon className="size-5 transition-transform group-data-[status=active]:-translate-y-0.5" strokeWidth={1.6} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
