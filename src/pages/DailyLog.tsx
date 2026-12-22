import { useMemo, useState } from "react";
import { BarChart3, CalendarDays, ChevronLeft, ChevronRight, ClipboardList, NotebookPen, Plus } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Bar, Card, ConfirmButton, Empty, Ring, SectionTitle, SubjectChip } from "../components/ui";
import { ManualLogForm } from "../components/ManualLogForm";
import { Lightbox } from "../components/Lightbox";
import { minutesByDate } from "../lib/stats";
import { DAY_SHORT, MONTH_NAMES, WEEK_ORDER } from "../lib/constants";
import { addDays, bn, fmtDateLong, fmtDuration, fmtDurationShort, hexA, parseDate, toDateStr, todayStr } from "../lib/utils";
import { cn } from "../utils/cn";

export function DailyLog() {
  const { sessions, notes, settings, getSubject, removeSession, setTab } = useApp();
  const today = todayStr();
  const [sel, setSel] = useState(today);
  const [view, setView] = useState(() => {
    const d = parseDate(today);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [box, setBox] = useState<{ images: string[]; start: number } | null>(null);

  const goal = settings.goalMinutes;
  const byDate = useMemo(() => minutesByDate(sessions), [sessions]);
  const noteDates = useMemo(() => new Set(notes.map((n) => n.date)), [notes]);

  const selectDate = (d: string) => {
    if (d > today) d = today;
    setSel(d);
    const p = parseDate(d);
    setView({ y: p.getFullYear(), m: p.getMonth() });
  };

  const shiftMonth = (delta: number) => {
    setView((v) => {
      const d = new Date(v.y, v.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  };

  // ক্যালেন্ডার ঘর
  const cells = useMemo(() => {
    const first = new Date(view.y, view.m, 1);
    const offset = WEEK_ORDER.indexOf(first.getDay());
    const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
    const arr: (string | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(toDateStr(new Date(view.y, view.m, d)));
    return arr;
  }, [view]);

  const monthStats = useMemo(() => {
    const days = cells.filter((c): c is string => !!c && (byDate[c] ?? 0) > 0);
    const total = days.reduce((s, d) => s + byDate[d], 0);
    return { total, count: days.length, avg: days.length ? total / days.length : 0 };
  }, [cells, byDate]);

  // নির্বাচিত দিনের তথ্য
  const daySessions = useMemo(() => sessions.filter((s) => s.date === sel).sort((a, b) => b.createdAt - a.createdAt), [sessions, sel]);
  const dayNotes = useMemo(() => notes.filter((n) => n.date === sel).sort((a, b) => b.createdAt - a.createdAt), [notes, sel]);
  const total = byDate[sel] ?? 0;
  const bySubject = useMemo(() => {
    const m: Record<string, number> = {};
    for (const s of daySessions) m[s.subjectId] = (m[s.subjectId] ?? 0) + s.minutes;
    return Object.entries(m)
      .map(([id, mins]) => ({ subject: getSubject(id), mins }))
      .sort((a, b) => b.mins - a.mins);
  }, [daySessions, getSubject]);
  const topMins = Math.max(1, ...bySubject.map((x) => x.mins));
  const reached = total >= goal;

  const timeOf = (ts: number) => {
    const d = new Date(ts);
    return `${bn(String(d.getHours()).padStart(2, "0"))}:${bn(String(d.getMinutes()).padStart(2, "0"))}`;
  };

  return (
    <div className="animate-rise">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* বাঁ পাশ: ক্যালেন্ডার */}
        <div className="space-y-5 lg:col-span-2">
          <Card color="#ff9500">
            <SectionTitle icon={<CalendarDays size={20} />} title="মাসের ক্যালেন্ডার" subtitle="যেকোনো দিনে ট্যাপ করে হিসাব দেখো" color="#ff9500" />

            <div className="mb-3 flex items-center justify-between">
              <button className="ghost-btn !p-2" onClick={() => shiftMonth(-1)} aria-label="আগের মাস">
                <ChevronLeft size={18} />
              </button>
              <p className="font-display text-lg font-bold text-white">
                {MONTH_NAMES[view.m]} {bn(view.y)}
              </p>
              <button className="ghost-btn !p-2" onClick={() => shiftMonth(1)} aria-label="পরের মাস">
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {WEEK_ORDER.map((d) => (
                <div key={d} className="pb-1 text-[11px] font-semibold text-violet-200/55">
                  {DAY_SHORT[d]}
                </div>
              ))}
              {cells.map((c, i) => {
                if (!c) return <div key={`e${i}`} />;
                const mins = byDate[c] ?? 0;
                const ratio = Math.min(1, mins / Math.max(goal, 1));
                const future = c > today;
                const isSel = c === sel;
                const isToday = c === today;
                let bg = "rgba(255,255,255,0.04)";
                if (mins > 0) bg = ratio >= 1 ? "rgba(182,255,0,0.4)" : hexA("#00f0ff", 0.14 + 0.4 * ratio);
                return (
                  <button
                    key={c}
                    disabled={future}
                    onClick={() => selectDate(c)}
                    className={cn(
                      "relative aspect-square cursor-pointer rounded-lg border text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-25",
                      isSel ? "scale-105 text-white" : "text-white/80 hover:border-cyan-300/70",
                    )}
                    style={{
                      background: bg,
                      borderColor: isSel ? "#ff2e97" : isToday ? "rgba(255,46,151,0.55)" : "rgba(255,255,255,0.08)",
                      boxShadow: isSel ? "0 0 16px rgba(255,46,151,0.8), inset 0 0 10px rgba(255,46,151,0.35)" : "none",
                    }}
                    title={mins > 0 ? fmtDuration(mins) : undefined}
                  >
                    {bn(parseDate(c).getDate())}
                    {noteDates.has(c) && <span className="absolute right-1 bottom-1 h-1.5 w-1.5 rounded-full bg-neon-purple shadow-[0_0_6px_#a855ff]" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-violet-200/60">
              <span className="flex items-center gap-1.5">
                <i className="h-3 w-3 rounded bg-cyan-400/40" /> পড়েছ
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-3 w-3 rounded bg-lime-300/60" /> লক্ষ্য পূরণ
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-1.5 w-1.5 rounded-full bg-neon-purple" /> নোট আছে
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                ["মোট পড়া", fmtDurationShort(monthStats.total), "#00f0ff"],
                ["পড়ার দিন", `${bn(monthStats.count)} দিন`, "#ff2e97"],
                ["দিনে গড়", fmtDurationShort(monthStats.avg), "#b6ff00"],
              ].map(([l, v, c]) => (
                <div key={l} className="rounded-xl border px-1 py-2" style={{ borderColor: hexA(c, 0.4), background: hexA(c, 0.07) }}>
                  <p className="text-[11px] text-violet-200/60">{l}</p>
                  <p className="font-display text-base font-bold" style={{ color: c }}>
                    {v}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {sel <= today && (
            <Card color="#b6ff00">
              <SectionTitle icon={<Plus size={20} />} title="এই দিনে সময় যোগ করো" subtitle={fmtDateLong(sel)} color="#b6ff00" />
              <ManualLogForm date={sel} />
            </Card>
          )}
        </div>

        {/* ডান পাশ: দিনের হিসাব */}
        <div className="space-y-5 lg:col-span-3">
          <Card color="#ff2e97">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button className="ghost-btn !p-2" onClick={() => selectDate(addDays(sel, -1))} aria-label="আগের দিন">
                  <ChevronLeft size={18} />
                </button>
                <button className="ghost-btn !p-2" onClick={() => selectDate(addDays(sel, 1))} disabled={sel >= today} aria-label="পরের দিন" style={sel >= today ? { opacity: 0.35 } : undefined}>
                  <ChevronRight size={18} />
                </button>
                {sel !== today && (
                  <button className="ghost-btn !py-2" onClick={() => selectDate(today)}>
                    আজ
                  </button>
                )}
              </div>
              <input type="date" className="field !w-auto !py-2 text-sm" value={sel} max={today} onChange={(e) => e.target.value && selectDate(e.target.value)} />
            </div>

            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <Ring size={150} stroke={13} progress={total / Math.max(goal, 1)} color={reached ? "#b6ff00" : "#ff2e97"} color2={reached ? "#00ffa3" : "#a855ff"}>
                <div>
                  <p className="font-display text-xl leading-tight font-extrabold text-white">{fmtDurationShort(total)}</p>
                  <p className="text-[11px] text-violet-200/60">লক্ষ্য {fmtDurationShort(goal)}</p>
                </div>
              </Ring>
              <div className="text-center sm:text-left">
                <p className="text-sm text-violet-200/65">{fmtDateLong(sel)}</p>
                <p className="font-display mt-1 text-3xl font-extrabold">
                  <span className="neon-text">{total > 0 ? fmtDuration(total) : "পড়া হয়নি"}</span>
                </p>
                <p className="mt-1 text-sm text-white/75">
                  {total === 0
                    ? "এই দিনে কোনো পড়ার হিসাব নেই।"
                    : reached
                      ? "🎉 দারুণ! দিনের লক্ষ্য পূরণ হয়েছে।"
                      : `লক্ষ্য পূরণে আর ${fmtDuration(goal - total)} বাকি ছিল।`}
                </p>
                <p className="mt-1 text-xs text-violet-200/50">
                  {bn(daySessions.length)} টি সেশন • {bn(dayNotes.length)} টি নোট
                </p>
              </div>
            </div>
          </Card>

          <Card color="#00f0ff">
            <SectionTitle icon={<BarChart3 size={20} />} title="কোন বিষয় কতক্ষণ" subtitle="দিনের বিষয়ভিত্তিক সময়" color="#00f0ff" />
            {bySubject.length === 0 ? (
              <Empty emoji="📊" title="কোনো হিসাব নেই" hint="টাইমার চালিয়ে বা হাতে সময় যোগ করে হিসাব জমাও।" />
            ) : (
              <ul className="space-y-4">
                {bySubject.map(({ subject: s, mins }) => (
                  <li key={s.id}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <SubjectChip subject={s} small />
                      <span className="text-sm font-bold" style={{ color: s.color }}>
                        {fmtDuration(mins)} <span className="text-xs font-normal text-violet-200/50">({bn(Math.round((mins / total) * 100))}%)</span>
                      </span>
                    </div>
                    <Bar value={mins / topMins} color={s.color} />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card color="#a855ff">
            <SectionTitle icon={<ClipboardList size={20} />} title="সেশনের তালিকা" color="#a855ff" />
            {daySessions.length === 0 ? (
              <Empty emoji="🕒" title="এই দিনে কোনো সেশন নেই" />
            ) : (
              <ul className="space-y-2">
                {daySessions.map((s) => {
                  const sub = getSubject(s.subjectId);
                  return (
                    <li key={s.id} className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2.5">
                      <span className="text-2xl">{sub.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold" style={{ color: sub.color }}>
                          {sub.name}
                        </p>
                        <p className="text-xs text-violet-200/55">
                          {s.source === "timer" ? "⏱ টাইমার" : "✍️ হাতে যোগ"} • {timeOf(s.createdAt)}
                        </p>
                      </div>
                      <span className="rounded-full px-2.5 py-1 text-sm font-bold" style={{ color: sub.color, background: hexA(sub.color, 0.14) }}>
                        {fmtDurationShort(s.minutes)}
                      </span>
                      <ConfirmButton iconOnly onConfirm={() => removeSession(s.id)} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card color="#ffe600">
            <SectionTitle
              icon={<NotebookPen size={20} />}
              title="এই দিনের নোট"
              color="#ffe600"
              right={
                <button className="ghost-btn !py-1.5 !text-xs" onClick={() => setTab("notes")}>
                  নোট ট্যাবে যাও →
                </button>
              }
            />
            {dayNotes.length === 0 ? (
              <Empty emoji="📝" title="এই দিনে কোনো নোট নেই" />
            ) : (
              <ul className="space-y-3">
                {dayNotes.map((n) => {
                  const s = getSubject(n.subjectId);
                  return (
                    <li key={n.id} className="rounded-xl border p-3" style={{ borderColor: hexA(s.color, 0.4), background: hexA(s.color, 0.05) }}>
                      <div className="mb-1 flex items-center gap-2">
                        <SubjectChip subject={s} small />
                        <p className="truncate font-semibold text-white">{n.title || "শিরোনামহীন নোট"}</p>
                      </div>
                      {n.text && <p className="note-text line-clamp-3 text-sm text-white/75">{n.text}</p>}
                      {n.images.length > 0 && (
                        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                          {n.images.map((src, idx) => (
                            <img key={idx} src={src} alt="নোটের ছবি" loading="lazy" onClick={() => setBox({ images: n.images, start: idx })} className="h-16 w-16 shrink-0 cursor-zoom-in rounded-lg border border-white/15 object-cover" />
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {box && <Lightbox images={box.images} start={box.start} onClose={() => setBox(null)} />}
    </div>
  );
}
