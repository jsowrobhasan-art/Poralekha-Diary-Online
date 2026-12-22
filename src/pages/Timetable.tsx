import { useMemo, useState } from "react";
import { CalendarClock, CalendarPlus, Palette, Play, Plus } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Card, ConfirmButton, Empty, SectionTitle, SubjectChip } from "../components/ui";
import { DAY_NAMES, DAY_SHORT, NEON_COLORS, SUBJECT_EMOJIS, WEEK_ORDER } from "../lib/constants";
import { bn, fmtDuration, fmtDurationShort, fmtTime, hexA, slotMinutes, timeToMin } from "../lib/utils";
import { cn } from "../utils/cn";

function addMinutesToTime(t: string, add: number): string {
  const total = (timeToMin(t) + add) % (24 * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function Timetable() {
  const { subjects, getSubject, routines, addRoutines, removeRoutine, addSubject, removeSubject, setTab, timer } = useApp();
  const todayDow = new Date().getDay();
  const [selDay, setSelDay] = useState(todayDow);

  // স্লট যোগের ফর্ম
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [start, setStart] = useState("16:00");
  const [end, setEnd] = useState("17:00");
  const [days, setDays] = useState<number[]>([todayDow]);
  const [added, setAdded] = useState(false);

  // নতুন বিষয়
  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState(SUBJECT_EMOJIS[0]);
  const [newColor, setNewColor] = useState(NEON_COLORS[0]);

  const effSubject = subjects.some((s) => s.id === subjectId) ? subjectId : (subjects[0]?.id ?? "");

  const byDay = useMemo(() => {
    const m: Record<number, typeof routines> = {};
    for (let d = 0; d < 7; d++) {
      m[d] = routines.filter((r) => r.day === d).sort((a, b) => timeToMin(a.start) - timeToMin(b.start));
    }
    return m;
  }, [routines]);

  const dayTotal = (d: number) => byDay[d].reduce((sum, r) => sum + slotMinutes(r.start, r.end), 0);
  const slots = byDay[selDay];
  const duration = slotMinutes(start, end);
  const invalid = !effSubject || days.length === 0 || start === end;

  const toggleDay = (d: number) => setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));

  const submitSlot = () => {
    if (invalid) return;
    addRoutines(days.map((d) => ({ day: d, subjectId: effSubject, start, end })));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
    if (!days.includes(selDay)) setSelDay(days[0]);
  };

  const startSlot = (sid: string, mins: number) => {
    if (timer.state.status === "idle") timer.configure({ subjectId: sid, minutes: mins, kind: "focus" });
    setTab("focus");
  };

  const submitSubject = () => {
    if (!newName.trim()) return;
    addSubject(newName, newEmoji, newColor);
    setNewName("");
  };

  return (
    <div className="animate-rise space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* সাপ্তাহিক রুটিন */}
        <Card color="#b6ff00" className="lg:col-span-3">
          <SectionTitle icon={<CalendarClock size={20} />} title="সাপ্তাহিক রুটিন" subtitle="কোন বিষয় কখন, কতক্ষণ — সব এক জায়গায়" color="#b6ff00" />

          <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-2">
            {WEEK_ORDER.map((d) => {
              const active = selDay === d;
              const total = dayTotal(d);
              return (
                <button
                  key={d}
                  onClick={() => setSelDay(d)}
                  className={cn(
                    "relative flex min-w-[64px] flex-1 cursor-pointer flex-col items-center rounded-xl border px-2 py-2 transition-all",
                    active ? "text-[#07030f]" : "text-violet-100/80 hover:border-lime-300/60",
                  )}
                  style={
                    active
                      ? { background: "#b6ff00", borderColor: "#b6ff00", boxShadow: "0 0 20px rgba(182,255,0,0.65)" }
                      : { background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.1)" }
                  }
                >
                  <span className="text-sm font-bold">{DAY_SHORT[d]}</span>
                  <span className={cn("text-[10px]", active ? "text-black/70" : "text-violet-200/50")}>{total > 0 ? fmtDurationShort(total) : "—"}</span>
                  {d === todayDow && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-neon-pink shadow-[0_0_10px_#ff2e97]" title="আজ" />}
                </button>
              );
            })}
          </div>

          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">
              {DAY_NAMES[selDay]} {selDay === todayDow && <span className="ml-1 rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-xs text-neon-pink">আজ</span>}
            </h3>
            <span className="text-sm text-violet-200/60">মোট {fmtDuration(dayTotal(selDay))}</span>
          </div>

          {slots.length === 0 ? (
            <Empty emoji="🗓️" title={`${DAY_NAMES[selDay]}-এর জন্য কোনো রুটিন নেই`} hint="নিচের (বা পাশের) ফর্ম থেকে বিষয় ও সময় বেছে স্লট যোগ করো।" />
          ) : (
            <ol className="relative space-y-3 border-l-2 border-dashed border-white/15 pl-5">
              {slots.map((r) => {
                const s = getSubject(r.subjectId);
                const mins = slotMinutes(r.start, r.end);
                return (
                  <li key={r.id} className="relative">
                    <span
                      className="absolute top-5 -left-[27px] h-3 w-3 rounded-full"
                      style={{ background: s.color, boxShadow: `0 0 12px ${s.color}` }}
                    />
                    <div
                      className="flex flex-wrap items-center gap-3 rounded-xl border px-3.5 py-3"
                      style={{ borderColor: hexA(s.color, 0.5), background: hexA(s.color, 0.07), boxShadow: `0 0 16px ${hexA(s.color, 0.15)}` }}
                    >
                      <span className="text-3xl">{s.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-lg font-bold" style={{ color: s.color }}>
                          {s.name}
                        </p>
                        <p className="text-sm text-white/75">
                          {fmtTime(r.start)} → {fmtTime(r.end)}
                        </p>
                      </div>
                      <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={{ color: s.color, background: hexA(s.color, 0.15) }}>
                        {fmtDurationShort(mins)}
                      </span>
                      <div className="flex gap-1.5">
                        {r.day === todayDow && (
                          <button className="ghost-btn !p-2" title="ফোকাস শুরু করো" onClick={() => startSlot(r.subjectId, mins)}>
                            <Play size={15} />
                          </button>
                        )}
                        <ConfirmButton iconOnly onConfirm={() => removeRoutine(r.id)} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>

        {/* নতুন স্লট */}
        <Card color="#ff2e97" className="lg:col-span-2">
          <SectionTitle icon={<CalendarPlus size={20} />} title="নতুন স্লট যোগ করো" subtitle="সময় ঠিক করো, রুটিনে বসাও" color="#ff2e97" />
          <div className="space-y-4">
            <div>
              <label className="lbl">বিষয়</label>
              <div className="flex flex-wrap gap-2">
                {subjects.map((s) => (
                  <SubjectChip key={s.id} subject={s} small active={s.id === effSubject} onClick={() => setSubjectId(s.id)} />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="lbl">শুরু</label>
                <input type="time" className="field" value={start} onChange={(e) => setStart(e.target.value)} />
              </div>
              <div>
                <label className="lbl">শেষ</label>
                <input type="time" className="field" value={end} onChange={(e) => setEnd(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="lbl">অথবা শুরুর সময় থেকে কতক্ষণ?</label>
              <div className="flex flex-wrap gap-1.5">
                {[30, 45, 60, 90, 120].map((m) => (
                  <button key={m} type="button" className="ghost-btn !px-2.5 !py-1 !text-xs" onClick={() => setEnd(addMinutesToTime(start, m))}>
                    +{m >= 60 && m % 60 === 0 ? `${bn(m / 60)} ঘণ্টা` : `${bn(m)} মি.`}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-sm text-neon-lime">
                ⏱ সময়কাল: <b>{start === end ? "—" : fmtDuration(duration)}</b>
              </p>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="lbl !mb-0">কোন কোন দিন?</label>
                <div className="flex gap-2 text-xs">
                  <button className="text-neon-cyan hover:underline" onClick={() => setDays([0, 1, 2, 3, 4, 5, 6])}>
                    সব দিন
                  </button>
                  <button className="text-neon-pink hover:underline" onClick={() => setDays([])}>
                    মুছো
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {WEEK_ORDER.map((d) => {
                  const on = days.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDay(d)}
                      className="cursor-pointer rounded-lg border py-2 text-xs font-bold transition-all"
                      style={
                        on
                          ? { background: "#00f0ff", color: "#07030f", borderColor: "#00f0ff", boxShadow: "0 0 14px rgba(0,240,255,0.6)" }
                          : { background: "rgba(255,255,255,0.04)", color: "rgba(230,215,255,0.7)", borderColor: "rgba(255,255,255,0.1)" }
                      }
                    >
                      {DAY_SHORT[d]}
                    </button>
                  );
                })}
              </div>
            </div>

            <button className="neon-btn w-full" onClick={submitSlot} disabled={invalid}>
              {added ? "✓ রুটিনে যোগ হয়েছে!" : (
                <>
                  <Plus size={18} /> রুটিনে যোগ করো
                </>
              )}
            </button>
          </div>
        </Card>
      </div>

      {/* বিষয় ম্যানেজার */}
      <Card color="#a855ff">
        <SectionTitle icon={<Palette size={20} />} title="আমার বিষয়সমূহ" subtitle="নিজের বিষয় যোগ করো বা বাদ দাও" color="#a855ff" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {subjects.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2" style={{ borderColor: hexA(s.color, 0.4), background: hexA(s.color, 0.06) }}>
                <span className="min-w-0 truncate font-semibold" style={{ color: s.color }}>
                  {s.emoji} {s.name}
                </span>
                {subjects.length > 1 && <ConfirmButton iconOnly onConfirm={() => removeSubject(s.id)} />}
              </li>
            ))}
          </ul>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-black/20 p-4">
            <p className="text-sm font-semibold text-white/90">➕ নতুন বিষয়</p>
            <input className="field" placeholder="বিষয়ের নাম (যেমন: পদার্থবিজ্ঞান)" maxLength={28} value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submitSubject()} />
            <div>
              <label className="lbl">ইমোজি</label>
              <div className="flex flex-wrap gap-1.5">
                {SUBJECT_EMOJIS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setNewEmoji(e)}
                    className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border text-lg transition-all"
                    style={newEmoji === e ? { borderColor: "#00f0ff", background: "rgba(0,240,255,0.15)", boxShadow: "0 0 12px rgba(0,240,255,0.5)" } : { borderColor: "rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)" }}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="lbl">নিয়ন রঙ</label>
              <div className="flex flex-wrap gap-2">
                {NEON_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    aria-label={c}
                    className="h-8 w-8 cursor-pointer rounded-full transition-transform hover:scale-110"
                    style={{ background: c, boxShadow: newColor === c ? `0 0 0 3px #07030f, 0 0 0 5px ${c}, 0 0 20px ${c}` : `0 0 10px ${hexA(c, 0.6)}` }}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <SubjectChip subject={{ id: "preview", name: newName.trim() || "প্রিভিউ", emoji: newEmoji, color: newColor }} />
              <button className="neon-btn" onClick={submitSubject} disabled={!newName.trim()}>
                <Plus size={16} /> যোগ করো
              </button>
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs text-violet-200/45">⚠️ কোনো বিষয় মুছলে তার রুটিন স্লটও মুছে যাবে। আগের পড়ার হিসাব ও নোট থেকে যাবে।</p>
      </Card>
    </div>
  );
}
