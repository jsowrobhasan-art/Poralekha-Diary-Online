import { useState } from "react";
import { BookOpenText, Settings as Cog, Sparkles } from "lucide-react";
import { Nav } from "./Nav";
import { SettingsModal } from "./SettingsModal";

export function CreatorBadge({ className = "" }: { className?: string }) {
  return (
    <div
      className={
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-fuchsia-400/60 bg-fuchsia-500/10 px-2.5 py-1 text-xs font-semibold tracking-wide shadow-[0_0_18px_rgba(255,46,151,0.45)] sm:gap-1.5 sm:px-3 sm:text-sm " +
        className
      }
    >
      <Sparkles size={14} className="text-neon-yellow" />
      <span className="neon-text font-display text-sm font-bold sm:text-base">Made By Jackie</span>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#07030f]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="animate-flicker relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-cyan-300/70 bg-cyan-400/10 text-neon-cyan shadow-[0_0_20px_rgba(0,240,255,0.55),inset_0_0_14px_rgba(0,240,255,0.25)] sm:h-11 sm:w-11">
            <BookOpenText size={22} />
          </div>
          <div className="leading-tight">
            <h1 className="neon-text font-display text-lg font-extrabold whitespace-nowrap sm:text-2xl">পড়ালেখা ডায়েরি</h1>
            <p className="hidden text-xs text-violet-200/60 sm:block">প্রতিদিনের পড়া • নোট • সময়ের হিসাব</p>
          </div>
        </div>

        <Nav variant="top" />

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <CreatorBadge />
          <button className="ghost-btn !p-2 sm:!p-2.5" onClick={() => setOpen(true)} aria-label="সেটিংস" title="সেটিংস">
            <Cog size={18} />
          </button>
        </div>
      </div>
      <SettingsModal open={open} onClose={() => setOpen(false)} />
    </header>
  );
}
