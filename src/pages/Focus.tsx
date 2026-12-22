import { useCallback, useEffect, useMemo, useState } from "react";
import { Clock3, Coffee, Lightbulb, Maximize2, Timer } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Card, ConfirmButton, Empty, Ring, SectionTitle, SubjectChip } from "../components/ui";
import { FinishedBanner, TimerControls } from "../components/TimerParts";
import { ProjectorMode } from "../components/ProjectorMode";
import { DURATION_PRESETS } from "../lib/constants";
import { bn, fmtClock, fmtDuration, hexA, todayStr } from "../lib/utils";
import { cn } from "../utils/cn";

const BREAK_PRESETS = [5, 10, 15];

const TIPS = [
  ["📵", "ফোন সাইলেন্ট করে দূরে রাখো"],
  ["💧", "পাশে এক গ্লাস পানি রাখো"],
  ["✍️", "পড়তে পড়তে ছোট নোট লিখে রাখো"],
  ["⏰", "২৫ মিনিট পড়া, ৫ মিনিট বিরতি — পোমোডোরো নিয়ম"],
  ["🌬️", "বিরতিতে একটু হাঁটো, গভীর শ্বাস নাও"],
];

export function Focus() {
  const { timer, subjects, getSubject, sessions, removeSession } = useApp();
  const { state, remaining } = timer;
  const idle = state.status === "idle";
  const isFocus = state.kind === "focus";
  const [projector, setProjector] = useState(false);
  const closeProjector = useCallback(() => setProjector(false), []);
  const [custom, setCustom] = useState("");

  // সাবজেক্ট মুছে গেলে প্রথমটা বেছে নাও
  useEffect(() => {
    if (idle && subjects.length > 0 && !subjects.some((s) => s.id === state.subjectId)) {
      timer.configure({ subjectId: subjects[0].id });
    }
  }, [idle, subjects, state.subjectId, timer]);

  const subject = getSubject(state.subjectId);
  const color = isFocus ? subject.color : "#00ffa3";
  const progress = state.totalSec > 0 ? 1 - remaining / state.totalSec : 0;
  const presets = isFocus ? DURATION_PRESETS : BREAK_PRESETS;
  const totalMin = Math.round(state.totalSec / 60);

  const today = todayStr();
  const todaySessions = useMemo(
    () => sessions.filter((s) => s.date === today).sort((a, b) => b.createdAt - a.createdAt),
    [sessions, today],
  );

  const applyCustom = (v: string) => {
    setCustom(v);
    const n = Number(v);
    if (n >= 1 && n <= 300) timer.configure({ minutes: n });
  };

  const sessionTime = (ts: number) => {
    const d = new Date(ts);
    return `${bn(String(d.getHours()).padStart(2, "0"))}:${bn(String(d.getMinutes()).padStart(2, "0"))}`;
  };

  return (
    <div className="animate-rise space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* টাইমার */}
        <Card color={color} className="lg:col-span-3">
          <SectionTitle
            icon={<Timer size={20} />}
            title="ফোকাস টাইমার"
            subtitle="মনোযোগ দিয়ে পড়ো, হিসাব নিজে নিজেই সেভ হবে"
            color={color}
            right={
              <button className="ghost-btn" onClick={() => setProjector(true)} title="বড় পর্দায় দেখো">
                <Maximize2 size={16} /> <span className="hidden sm:inline">প্রজেক্টর মোড</span>
              </button>
            }
          />

          {/* মোড */}
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/25 p-1.5">
            {(["focus", "break"] as const).map((k) => {
              const active = state.kind === k;
              const c = k === "focus" ? "#ff2e97" : "#00ffa3";
              return (
                <button
                  key={k}
                  disabled={!idle}
                  onClick={() => timer.configure({ kind: k, minutes: k === "focus" ? 25 : 5 })}
                  className={cn(
                    "flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all disabled:cursor-not-allowed",
                    active ? "text-white" : "text-violet-200/55 hover:text-white",
                  )}
                  style={active ? { background: hexA(c, 0.18), boxShadow: `inset 0 0 0 1px ${c}, 0 0 16px ${hexA(c, 0.5)}`, color: c } : undefined}
                >
                  {k === "focus" ? <Clock3 size={16} /> : <Coffee size={16} />}
                  {k === "focus" ? "পড়ার সময়" : "বিরতি"}
                </button>
              );
            })}
          </div>

          {/* বিষয় */}
          {isFocus && (
            <div className="mb-4">
              <label className="lbl">কোন বিষয় পড়বে?</label>
              <div className={cn("flex flex-wrap gap-2", !idle && "pointer-events-none opacity-60")}>
                {subjects.map((s) => (
                  <SubjectChip key={s.id} subject={s} small active={s.id === state.subjectId} onClick={() => timer.configure({ subjectId: s.id })} />
                ))}
              </div>
            </div>
          )}

          {/* রিং */}
          <div className="my-5 flex flex-col items-center gap-3">
            <Ring size={280} stroke={16} progress={progress} color={color} color2={isFocus ? "#ff2e97" : "#00f0ff"}>
              <div>
                <p className="mb-1 text-3xl">{isFocus ? subject.emoji : "☕"}</p>
                <p
                  className="big-digits text-6xl font-extrabold text-white"
                  style={{ textShadow: `0 0 16px ${color}, 0 0 42px ${hexA(color, 0.6)}` }}
                >
                  {fmtClock(remaining)}
                </p>
                <p className="mt-1.5 text-sm text-violet-200/70">
                  {state.status === "running" ? "চলছে…" : state.status === "paused" ? "থামানো আছে" : `${fmtDuration(totalMin)} এর সেশন`}
                </p>
              </div>
            </Ring>
          </div>

          {/* সময় নির্বাচন */}
          {idle && (
            <div className="mb-5">
              <label className="lbl text-center">কতক্ষণের জন্য?</label>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {presets.map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setCustom("");
                      timer.configure({ minutes: m });
                    }}
                    className="ghost-btn !px-3.5"
                    style={totalMin === m ? { borderColor: color, color, boxShadow: `0 0 14px ${hexA(color, 0.55)}` } : undefined}
                  >
                    {bn(m)} মি.
                  </button>
                ))}
                <input
                  className="field !w-28 !py-2 text-center"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={300}
                  placeholder="নিজে লেখো"
                  value={custom}
                  onChange={(e) => applyCustom(e.target.value)}
                />
              </div>
            </div>
          )}

          <TimerControls />
          {timer.finished && (
            <div className="mt-5">
              <FinishedBanner />
            </div>
          )}
        </Card>

        {/* ডান কলাম */}
        <div className="space-y-5 lg:col-span-2">
          <Card color="#ffe600">
            <SectionTitle icon={<Lightbulb size={20} />} title="মনোযোগের টিপস" color="#ffe600" />
            <ul className="space-y-2.5">
              {TIPS.map(([e, t]) => (
                <li key={t} className="flex items-start gap-3 rounded-xl bg-white/[0.04] px-3 py-2.5 text-sm text-white/85">
                  <span className="text-lg leading-none">{e}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card color="#a855ff">
            <SectionTitle icon={<Clock3 size={20} />} title="আজকের সেশন" subtitle={`মোট ${bn(todaySessions.length)} টি`} color="#a855ff" />
            {todaySessions.length === 0 ? (
              <Empty emoji="⏳" title="এখনো কোনো সেশন নেই" hint="টাইমার চালু করলেই এখানে জমা হবে।" />
            ) : (
              <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {todaySessions.map((s) => {
                  const sub = getSubject(s.subjectId);
                  return (
                    <li key={s.id} className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2">
                      <span className="text-xl">{sub.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold" style={{ color: sub.color }}>
                          {sub.name}
                        </p>
                        <p className="text-xs text-violet-200/55">
                          {fmtDuration(s.minutes)} • {s.source === "timer" ? "⏱ টাইমার" : "✍️ হাতে"} • {sessionTime(s.createdAt)}
                        </p>
                      </div>
                      <ConfirmButton iconOnly onConfirm={() => removeSession(s.id)} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {projector && <ProjectorMode onClose={closeProjector} />}
    </div>
  );
}
