import { BarChart3, CalendarClock, Home, NotebookPen, Timer } from "lucide-react";
import type { ComponentType } from "react";
import { useApp } from "../context/AppContext";
import type { TabKey } from "../lib/types";
import { cn } from "../utils/cn";
import { hexA } from "../lib/utils";

const TABS: { key: TabKey; label: string; color: string; Icon: ComponentType<{ size?: number }> }[] = [
  { key: "home", label: "হোম", color: "#ff2e97", Icon: Home },
  { key: "focus", label: "ফোকাস", color: "#00f0ff", Icon: Timer },
  { key: "routine", label: "রুটিন", color: "#b6ff00", Icon: CalendarClock },
  { key: "notes", label: "নোট", color: "#a855ff", Icon: NotebookPen },
  { key: "log", label: "হিসাব", color: "#ff9500", Icon: BarChart3 },
];

export function Nav({ variant }: { variant: "top" | "bottom" }) {
  const { tab, setTab, timer } = useApp();
  const running = timer.state.status === "running";

  if (variant === "top") {
    return (
      <nav className="hidden items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 md:flex">
        {TABS.map(({ key, label, color, Icon }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                "relative flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all",
                active ? "text-white" : "text-violet-200/60 hover:text-white",
              )}
              style={
                active
                  ? {
                      background: hexA(color, 0.16),
                      boxShadow: `0 0 18px ${hexA(color, 0.5)}, inset 0 0 0 1px ${hexA(color, 0.8)}`,
                      color,
                    }
                  : undefined
              }
            >
              <Icon size={17} />
              {label}
              {key === "focus" && running && (
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 animate-ping rounded-full bg-lime-300" />
              )}
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#0a0418]/90 px-2 pt-1.5 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {TABS.map(({ key, label, color, Icon }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="relative flex cursor-pointer flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition-all"
              style={{ color: active ? color : "rgba(220,205,255,0.5)" }}
            >
              <span
                className="grid h-8 w-12 place-items-center rounded-full transition-all"
                style={
                  active
                    ? { background: hexA(color, 0.18), boxShadow: `0 0 16px ${hexA(color, 0.65)}, inset 0 0 0 1px ${hexA(color, 0.7)}` }
                    : undefined
                }
              >
                <Icon size={19} />
              </span>
              {label}
              {key === "focus" && running && (
                <span className="absolute top-1 right-3 h-2.5 w-2.5 animate-ping rounded-full bg-lime-300" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
