import { Coffee, Pause, Play, RotateCcw, Save, Square, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { bn, fmtDuration, hexA } from "../lib/utils";
import { cn } from "../utils/cn";

export function TimerControls({ big }: { big?: boolean }) {
  const { timer } = useApp();
  const { state, start, pause, reset, finishEarly } = timer;
  const isFocus = state.kind === "focus";
  const sz = big ? "!px-7 !py-3.5 !text-lg" : "";

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {state.status === "idle" && (
        <button className={cn("neon-btn", sz)} onClick={start}>
          <Play size={big ? 22 : 18} /> {isFocus ? "পড়া শুরু করো" : "বিরতি শুরু"}
        </button>
      )}
      {state.status === "running" && (
        <>
          <button className={cn("neon-btn", sz)} onClick={pause}>
            <Pause size={big ? 22 : 18} /> থামাও
          </button>
          <button className={cn("ghost-btn", big && "!px-6 !py-3.5 !text-lg")} onClick={finishEarly}>
            {isFocus ? <Save size={big ? 20 : 16} /> : <Square size={big ? 20 : 16} />}
            {isFocus ? "শেষ করে সেভ করো" : "বিরতি শেষ"}
          </button>
        </>
      )}
      {state.status === "paused" && (
        <>
          <button className={cn("neon-btn", sz)} onClick={start}>
            <Play size={big ? 22 : 18} /> আবার চালাও
          </button>
          <button className={cn("ghost-btn", big && "!px-6 !py-3.5 !text-lg")} onClick={finishEarly}>
            {isFocus ? <Save size={big ? 20 : 16} /> : <Square size={big ? 20 : 16} />}
            {isFocus ? "শেষ করে সেভ করো" : "বিরতি শেষ"}
          </button>
          <button className={cn("ghost-btn", big && "!px-6 !py-3.5 !text-lg")} onClick={reset}>
            <RotateCcw size={big ? 20 : 16} /> রিসেট
          </button>
        </>
      )}
    </div>
  );
}

export function FinishedBanner({ compact }: { compact?: boolean }) {
  const { timer, getSubject } = useApp();
  const f = timer.finished;
  if (!f) return null;
  const s = getSubject(f.subjectId);

  const takeBreak = () => {
    timer.configure({ kind: "break", minutes: 5 });
    timer.start();
  };
  const backToFocus = () => {
    timer.configure({ kind: "focus", minutes: 25, subjectId: f.subjectId });
    timer.start();
  };

  const isFocus = f.kind === "focus";
  const color = isFocus ? "#b6ff00" : "#00f0ff";

  return (
    <div
      className="animate-pop relative rounded-2xl border p-4 text-center"
      style={{ borderColor: hexA(color, 0.8), background: hexA(color, 0.1), boxShadow: `0 0 26px ${hexA(color, 0.4)}` }}
    >
      <button className="absolute top-2 right-2 rounded-lg p-1 text-white/50 hover:text-white" onClick={timer.dismissFinished} aria-label="বন্ধ করো">
        <X size={16} />
      </button>
      {isFocus ? (
        f.minutes > 0 ? (
          <>
            <p className="font-display text-xl font-bold" style={{ color }}>
              {f.early ? "👍 ভালো করেছ!" : "🎉 অভিনন্দন! সেশন শেষ!"}
            </p>
            <p className="mt-1 text-white/85">
              {s.emoji} <b>{s.name}</b> — {fmtDuration(f.minutes)} পড়া তোমার হিসাবে যোগ হয়েছে।
            </p>
          </>
        ) : (
          <p className="text-white/85">⏱️ আধা মিনিটের কম হওয়ায় এই সেশন সেভ হয়নি।</p>
        )
      ) : (
        <p className="font-display text-lg font-bold" style={{ color }}>
          ☕ বিরতি শেষ! আবার পড়ায় ফিরে এসো।
        </p>
      )}
      {!compact && (
        <div className="mt-3 flex justify-center gap-2">
          {isFocus && !f.early && (
            <button className="ghost-btn" onClick={takeBreak}>
              <Coffee size={16} /> {bn(5)} মিনিট বিরতি নাও
            </button>
          )}
          {!isFocus && (
            <button className="neon-btn" onClick={backToFocus}>
              <Play size={16} /> আবার পড়া শুরু
            </button>
          )}
        </div>
      )}
    </div>
  );
}
