import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Minimize2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Ring } from "./ui";
import { FinishedBanner, TimerControls } from "./TimerParts";
import { CreatorBadge } from "./Header";
import { QUOTES } from "../lib/constants";
import { fmtClock, hexA } from "../lib/utils";

function calcSize() {
  return Math.max(240, Math.min(window.innerWidth * 0.86, window.innerHeight * 0.5, 760));
}

/** পুরো স্ক্রিন জুড়ে বড় টাইমার — প্রজেক্টর/বড় পর্দার মতো */
export function ProjectorMode({ onClose }: { onClose: () => void }) {
  const { timer, getSubject } = useApp();
  const { state, remaining } = timer;
  const subject = getSubject(state.subjectId);
  const isFocus = state.kind === "focus";
  const color = isFocus ? subject.color : "#00ffa3";
  const [size, setSize] = useState(calcSize);
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  // ফুলস্ক্রিন + রিসাইজ + ESC
  useEffect(() => {
    const el = document.documentElement;
    el.requestFullscreen?.().catch(() => undefined);

    const onResize = () => setSize(calcSize());
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const onFs = () => {
      if (!document.fullscreenElement) onClose();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
      document.body.style.overflow = prev;
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => undefined);
    };
  }, [onClose]);

  const progress = state.totalSec > 0 ? 1 - remaining / state.totalSec : 0;
  const label =
    state.status === "running" ? (isFocus ? "মনোযোগ দিয়ে পড়ছি…" : "বিরতি চলছে ☕") : state.status === "paused" ? "থামানো আছে ⏸" : "শুরু করতে প্রস্তুত";

  return createPortal(
    <div className="fixed inset-0 z-[120] flex flex-col items-center justify-between overflow-y-auto bg-[#05020b] px-4 py-5">
      {/* ব্যাকগ্রাউন্ড গ্লো */}
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div
        className="animate-float pointer-events-none absolute top-1/4 left-1/4 h-[40vmax] w-[40vmax] rounded-full blur-[110px]"
        style={{ background: hexA(color, 0.22) }}
      />
      <div className="animate-float-slow pointer-events-none absolute right-1/4 bottom-1/4 h-[36vmax] w-[36vmax] rounded-full bg-fuchsia-600/20 blur-[110px]" />

      {/* টপ বার */}
      <div className="relative z-10 flex w-full max-w-5xl items-center justify-between gap-3">
        <CreatorBadge />
        <button className="ghost-btn" onClick={onClose}>
          <Minimize2 size={16} /> বন্ধ করো (Esc)
        </button>
      </div>

      {/* মাঝখান */}
      <div className="relative z-10 flex flex-col items-center gap-3 text-center">
        <p className="font-display text-2xl font-bold sm:text-4xl" style={{ color }}>
          {isFocus ? `${subject.emoji} ${subject.name}` : "☕ বিরতির সময়"}
        </p>
        <Ring size={size} stroke={Math.max(14, size * 0.04)} progress={progress} color={color} color2={isFocus ? "#ff2e97" : "#00f0ff"}>
          <div>
            <div
              className="big-digits font-extrabold text-white"
              style={{ fontSize: size * (remaining >= 3600 ? 0.17 : 0.24), textShadow: `0 0 20px ${color}, 0 0 60px ${hexA(color, 0.7)}` }}
            >
              {fmtClock(remaining)}
            </div>
            <p className="mt-2 text-sm text-violet-200/75 sm:text-xl">{label}</p>
          </div>
        </Ring>
        <div className="w-full max-w-md">
          <FinishedBanner compact />
        </div>
        <TimerControls big />
      </div>

      {/* নিচে */}
      <div className="relative z-10 mt-4 text-center">
        <p className="mx-auto max-w-xl text-sm text-violet-100/70 sm:text-lg">{quote}</p>
        <p className="neon-text font-display mt-2 text-xl font-extrabold sm:text-2xl">Made By Jackie</p>
      </div>
    </div>,
    document.body,
  );
}
