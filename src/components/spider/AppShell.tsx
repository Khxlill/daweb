import { useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { KeyRound, Moon, NotebookText, PenLine, Sun, Waypoints } from "lucide-react";
import { actions, hydrate, useHydrated, useSpider } from "@/lib/spider/store";
import { WebPattern } from "./bits";

const tabs = [
  { to: "/", label: "Today", icon: Waypoints },
  { to: "/capture", label: "Capture", icon: PenLine },
  { to: "/back", label: "Back page", icon: NotebookText },
  { to: "/key", label: "Key", icon: KeyRound },
] as const;

export const THEME_COLORS = { day: "#F9FAFC", night: "#0B0F1A" };

export function AppShell({ children }: { children: ReactNode }) {
  const { night } = useSpider();
  const hydrated = useHydrated();
  useEffect(() => hydrate(), []);
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", night);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", night ? THEME_COLORS.night : THEME_COLORS.day);
  }, [night, hydrated]);
  useEffect(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-transparent bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-md items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-primary">
              <WebPattern className="size-5 text-primary-foreground/90" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight">Spider Web</span>
          </Link>
          <button
            type="button"
            onClick={() => actions.setNight(!night)}
            aria-label={night ? "Switch to Day page" : "Switch to Night page"}
            className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-muted-foreground shadow-card transition-colors hover:text-foreground"
          >
            {night ? (
              <Sun className="size-3.5" strokeWidth={1.8} />
            ) : (
              <Moon className="size-3.5" strokeWidth={1.8} />
            )}
            {night ? "Day page" : "Night page"}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-md px-4 pb-32">
        {hydrated ? <div className="fade-up">{children}</div> : null}
      </main>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-xl"
      >
        <ul className="mx-auto grid max-w-md grid-cols-4 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1">
          {tabs.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact: true }}
                className="group flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-muted-foreground transition-colors data-[status=active]:text-primary"
              >
                <span className="grid h-7 w-12 place-items-center rounded-full transition-colors group-data-[status=active]:bg-primary/10">
                  <Icon className="size-[19px]" strokeWidth={1.7} />
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
