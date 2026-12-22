import { AppProvider, useApp } from "./context/AppContext";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Nav } from "./components/Nav";
import { Dashboard } from "./pages/Dashboard";
import { Focus } from "./pages/Focus";
import { Timetable } from "./pages/Timetable";
import { Notes } from "./pages/Notes";
import { DailyLog } from "./pages/DailyLog";
import { fmtClock, hexA } from "./lib/utils";

function MiniTimer() {
  const { tab, setTab, timer, getSubject } = useApp();
  const { state, remaining } = timer;
  if (tab === "focus" || state.status === "idle") return null;
  const s = getSubject(state.subjectId);
  const color = state.kind === "focus" ? s.color : "#00ffa3";
  return (
    <button
      onClick={() => setTab("focus")}
      className="animate-pop fixed right-3 bottom-24 z-[60] flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold text-white backdrop-blur-md md:bottom-6 md:right-6"
      style={{
        borderColor: color,
        background: hexA("#07030f", 0.85),
        boxShadow: `0 0 22px ${hexA(color, 0.7)}`,
      }}
      title="ফোকাস টাইমারে যাও"
    >
      <span className={state.status === "running" ? "animate-pulse" : ""}>{state.kind === "focus" ? s.emoji : "☕"}</span>
      <span className="big-digits text-base" style={{ color }}>
        {fmtClock(remaining)}
      </span>
      {state.status === "paused" && <span className="text-xs text-white/60">⏸</span>}
    </button>
  );
}

function Shell() {
  const { tab } = useApp();

  return (
    <div className="relative min-h-screen">
      {/* নিয়ন ব্যাকগ্রাউন্ড */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0" />
        <div className="animate-float absolute -top-32 -left-24 h-[34rem] w-[34rem] rounded-full bg-fuchsia-600/25 blur-[120px]" />
        <div className="animate-float-slow absolute top-1/3 -right-32 h-[30rem] w-[30rem] rounded-full bg-cyan-500/20 blur-[120px]" />
        <div className="animate-float absolute -bottom-40 left-1/4 h-[28rem] w-[28rem] rounded-full bg-violet-600/25 blur-[120px]" />
        <div className="animate-float-slow absolute right-1/4 bottom-10 h-60 w-60 rounded-full bg-lime-400/10 blur-[100px]" />
      </div>

      <Header />

      <main className="mx-auto max-w-6xl px-4 pt-5 pb-28 md:pb-6">
        {tab === "home" && <Dashboard />}
        {tab === "focus" && <Focus />}
        {tab === "routine" && <Timetable />}
        {tab === "notes" && <Notes />}
        {tab === "log" && <DailyLog />}
      </main>

      <div className="pb-20 md:pb-0">
        <Footer />
      </div>

      <MiniTimer />
      <Nav variant="bottom" />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
