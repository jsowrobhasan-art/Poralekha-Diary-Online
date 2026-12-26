import { useEffect, useMemo, useRef, useState } from "react";
import { BookMarked, CalendarClock, Flame, Maximize, NotebookPen, Play, PlayCircle, Plus, Target, Timer, TrendingUp, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Bar, Card, Empty, Ring, SectionTitle, SubjectChip } from "../components/ui";
import { ManualLogForm } from "../components/ManualLogForm";
import { calcStreak, lastNDays, minutesByDate, minutesBySubject, useNow } from "../lib/stats";
import { DAY_SHORT, QUOTES } from "../lib/constants";
import {
  bn,
  fmtDateLong,
  fmtDuration,
  fmtDurationShort,
  fmtTime,
  greeting,
  hexA,
  parseDate,
  slotMinutes,
  timeToMin,
  todayStr,
} from "../lib/utils";

function StatTile({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <Card color={color} className="!p-3.5 sm:!p-4">
      <div className="flex items-center gap-3">
        <span
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xl"
          style={{ color, background: hexA(color, 0.14), boxShadow: `0 0 16px ${hexA(color, 0.4)}` }}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs text-violet-200/60">{label}</p>
          <p className="font-display truncate text-xl leading-tight font-bold" style={{ color }}>
            {value}
          </p>
        </div>
      </div>
    </Card>
  );
}


/**
 * অনলাইন ক্লাস ভিডিও তালিকা।
 * নতুন ভিডিও যোগ করতে subjectId অনুযায়ী videoId, title ও description যোগ করলেই হবে।
 * YouTube-এর আসল থাম্বনেইল সরাসরি দেখানো হয় এবং ভিডিও সাইটের ভেতরেই embed হয়।
 */
const ONLINE_CLASS_VIDEOS: Record<string, { id: string; title: string; description?: string }[]> = {
  math: [
    {
      id: "bF_UbL4HU2M",
      title: "গণিত — অনলাইন ক্লাস",
      description: "YouTube ভিডিওটি এই সাইটের মধ্যেই দেখা যাবে।",
    },
    {
      id: "foohpCdORbI",
      title: "গণিত — পরিমিতি সম্পূর্ণ অধ্যায় (SSC-27)",
      description: "YouTube ভিডিওটি এই সাইটের মধ্যেই দেখা যাবে।",
    },
  ],
  "english-grammar": [
    {
      id: "b9lGYaB-Q44",
      title: "English Grammar & Composition — অনলাইন ক্লাস",
      description: "YouTube ভিডিওটি এই সাইটের মধ্যেই দেখা যাবে।",
    },
    {
      id: "7F5p9HfpTtk",
      title: "English Grammar & Composition — নতুন অনলাইন ক্লাস",
      description: "YouTube ভিডিওটি এই সাইটের মধ্যেই দেখা যাবে।",
    },
  ],
  geography: [
    {
      id: "rdSVbSWEWJQ",
      title: "ভূগোল ও পরিবেশ — অনলাইন ক্লাস",
      description: "YouTube ভিডিওটি এই সাইটের মধ্যেই দেখা যাবে।",
    },
  ],
  history: [
    {
      id: "qBkzieMhBFc",
      title: "বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা — অনলাইন ক্লাস",
      description: "YouTube ভিডিওটি এই সাইটের মধ্যেই দেখা যাবে।",
    },
  ],
  biology: [
    {
      id: "MhXQHnm2l4E",
      title: "জীববিজ্ঞান — অনলাইন ক্লাস",
      description: "YouTube ভিডিওটি এই সাইটের মধ্যেই দেখা যাবে।",
    },
  ],
};

function OnlineClasses() {
  const { subjects } = useApp();
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const syncFullscreen = () => {
      const active = document.fullscreenElement === playerRef.current;
      setIsFullscreen(active);
      if (!active) {
        try { screen.orientation?.unlock?.(); } catch { /* orientation unlock is optional */ }
      }
    };
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  const openVideoFullscreen = async () => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (player.requestFullscreen) {
        await player.requestFullscreen();
        // Orientation lock is supported mainly by Android browsers and may be
        // denied by iOS/Safari or browsers that do not allow web-page rotation.
        try {
          if (screen.orientation?.lock) await screen.orientation.lock("landscape");
        } catch {
          // Fullscreen still works when the browser does not permit orientation lock.
        }
      }
    } catch {
      // Keep the embedded player usable if fullscreen is unavailable.
    }
  };

  const videos = selectedSubject ? (ONLINE_CLASS_VIDEOS[selectedSubject] ?? []) : [];
  const selected = subjects.find((subject) => subject.id === selectedSubject);

  return (
    <Card color="#00f0ff">
      <SectionTitle
        icon={<PlayCircle size={20} />}
        title="অনলাইন ক্লাস ★"
        subtitle="বিষয় নির্বাচন করে অনলাইন ভিডিও ক্লাস দেখো"
        color="#00f0ff"
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {subjects.map((subject) => {
          const active = selectedSubject === subject.id;
          const count = (ONLINE_CLASS_VIDEOS[subject.id] ?? []).length;
          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => {
                setSelectedSubject(subject.id);
                setPlayingVideo(null);
              }}
              className="flex min-w-0 items-center gap-2 rounded-xl border px-3 py-3 text-left transition hover:-translate-y-0.5"
              style={{
                borderColor: active ? subject.color : `${subject.color}55`,
                background: active ? `${subject.color}20` : "rgba(255,255,255,0.035)",
                boxShadow: active ? `0 0 16px ${subject.color}35` : "none",
              }}
            >
              <span className="text-xl">{subject.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold" style={{ color: active ? subject.color : "white" }}>
                  {subject.name}
                </span>
                <span className="block text-[10px] text-violet-200/55">
                  {count ? `${count}টি ভিডিও` : "ভিডিও যোগ করা হবে"}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {selectedSubject && (
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="text-xl">{selected?.emoji}</span>
              <h3 className="truncate font-bold" style={{ color: selected?.color ?? "#00f0ff" }}>
                {selected?.name} — ভিডিও ক্লাস
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedSubject(null);
                setPlayingVideo(null);
              }}
              className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label="বন্ধ করো"
            >
              <X size={17} />
            </button>
          </div>

          {videos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center">
              <div className="mb-2 text-3xl">🎬</div>
              <p className="font-semibold text-white/85">এই বিষয়ে এখনো কোনো ভিডিও যোগ করা হয়নি</p>
              <p className="mt-1 text-xs text-violet-200/55">পরবর্তীতে এই বিষয়ের ভিডিও যোগ করা যাবে।</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {videos.map((video) => (
                <div key={video.id} className="overflow-hidden rounded-xl border border-cyan-300/20 bg-[#090612]">
                  {playingVideo === video.id ? (
                    <div
                      ref={playerRef}
                      className={`relative w-full bg-black ${isFullscreen ? "h-full min-h-0" : "aspect-video"}`}
                      style={isFullscreen ? { width: "100vw", height: "100dvh", maxWidth: "none", maxHeight: "none" } : undefined}
                    >
                      <iframe
                        className="absolute inset-0 h-full w-full border-0"
                        src={`https://www.youtube.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0&controls=1&fs=1&disablekb=0`}
                        title={video.title}
                        loading="eager"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                      <button
                        type="button"
                        onClick={openVideoFullscreen}
                        className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-lg bg-black/75 text-white shadow-lg ring-1 ring-white/25 transition hover:bg-black"
                        aria-label="ল্যান্ডস্কেপ ফুলস্ক্রিন করো"
                        title="Landscape Full Screen"
                      >
                        <Maximize size={19} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlayingVideo(video.id)}
                      className="group relative block aspect-video w-full overflow-hidden text-left"
                      aria-label={`${video.title} চালু করো`}
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                        alt={`${video.title} থাম্বনেইল`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        onError={(event) => {
                          event.currentTarget.src = `https://img.youtube.com/vi/${video.id}/0.jpg`;
                        }}
                      />
                      <span className="absolute inset-0 grid place-items-center bg-black/20 transition group-hover:bg-black/35">
                        <span className="grid h-14 w-14 place-items-center rounded-full border border-white/60 bg-black/65 text-white shadow-xl transition group-hover:scale-110">
                          <Play fill="currentColor" size={25} />
                        </span>
                      </span>
                      <span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-1 text-[10px] font-semibold text-white">
                        সাইটেই দেখুন
                      </span>
                    </button>
                  )}
                  <div className="p-3">
                    <p className="text-sm font-bold text-white">{video.title}</p>
                    {video.description && <p className="mt-1 text-xs text-violet-200/55">{video.description}</p>}
                    {playingVideo === video.id && (
                      <button
                        type="button"
                        onClick={() => setPlayingVideo(null)}
                        className="mt-2 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                      >
                        ভিডিও বন্ধ করো
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export function Dashboard() {
  const { settings, sessions, routines, subjects, getSubject, notes, setTab, timer } = useApp();
  const now = useNow();
  const today = todayStr();

  const byDate = useMemo(() => minutesByDate(sessions), [sessions]);
  const todayMin = byDate[today] ?? 0;
  const bySub = useMemo(() => minutesBySubject(sessions, today), [sessions, today]);
  const streak = calcStreak(byDate);
  const goal = settings.goalMinutes;

  const week = useMemo(() => lastNDays(7, today), [today]);
  const weekVals = week.map((d) => byDate[d] ?? 0);
  const weekTotal = weekVals.reduce((a, b) => a + b, 0);
  const chartMax = Math.max(goal, ...weekVals, 30) * 1.15;

  const todayNotes = notes.filter((n) => n.date === today).length;

  const dow = now.getDay();
  const todaySlots = useMemo(
    () => routines.filter((r) => r.day === dow).sort((a, b) => timeToMin(a.start) - timeToMin(b.start)),
    [routines, dow],
  );
  const planned = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of todaySlots) m[r.subjectId] = (m[r.subjectId] ?? 0) + slotMinutes(r.start, r.end);
    return m;
  }, [todaySlots]);

  const subjectRows = subjects
    .map((s) => ({ s, done: bySub[s.id] ?? 0, plan: planned[s.id] ?? 0 }))
    .filter((r) => r.done > 0 || r.plan > 0)
    .sort((a, b) => b.done - a.done);
  const topDone = Math.max(30, ...subjectRows.map((r) => r.done));

  const quote = QUOTES[Math.floor(now.getTime() / 86400000) % QUOTES.length];
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const progress = goal > 0 ? todayMin / goal : 0;
  const reached = todayMin >= goal;

  const startSlot = (subjectId: string, minutes: number) => {
    if (timer.state.status === "idle") timer.configure({ subjectId, minutes, kind: "focus" });
    setTab("focus");
  };

  return (
    <div className="animate-rise space-y-5">
      {/* হিরো */}
      <Card color="#ff2e97" className="relative overflow-hidden !p-5 sm:!p-7">
        <div className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          <div className="text-center sm:text-left">
            <p className="text-sm text-violet-200/70">{fmtDateLong(today)}</p>
            <h2 className="font-display mt-1 text-3xl leading-tight font-extrabold sm:text-4xl">
              <span className="neon-text">
                {greeting()}
                {settings.name ? `, ${settings.name}` : ""}!
              </span>{" "}
              👋
            </h2>
            <p className="mt-3 max-w-md text-base text-white/85">{quote}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
              <button className="neon-btn" onClick={() => setTab("focus")}>
                <Play size={18} /> ফোকাস শুরু করো
              </button>
              <button className="ghost-btn" onClick={() => setTab("notes")}>
                <NotebookPen size={16} /> নতুন নোট
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <Ring size={188} stroke={15} progress={progress} color={reached ? "#b6ff00" : "#ff2e97"} color2={reached ? "#00ffa3" : "#00f0ff"}>
              <div>
                <p className="text-xs text-violet-200/60">আজ পড়েছ</p>
                <p className="font-display text-2xl leading-tight font-extrabold text-white">{fmtDurationShort(todayMin)}</p>
                <p className="text-xs text-violet-200/60">লক্ষ্য {fmtDurationShort(goal)}</p>
              </div>
            </Ring>
            <p className="text-sm font-semibold" style={{ color: reached ? "#b6ff00" : "#ffd6ef" }}>
              {reached ? "🎉 আজকের লক্ষ্য পূরণ!" : `আর ${fmtDuration(goal - todayMin)} বাকি`}
            </p>
          </div>
        </div>
      </Card>

      {/* স্ট্যাট */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile icon={<Flame size={22} />} label="টানা পড়ার দিন" value={`${bn(streak)} দিন`} color="#ff9500" />
        <StatTile icon={<TrendingUp size={22} />} label="গত ৭ দিনে" value={fmtDurationShort(weekTotal)} color="#00f0ff" />
        <StatTile icon={<NotebookPen size={22} />} label="আজকের নোট" value={`${bn(todayNotes)} টি`} color="#a855ff" />
        <StatTile
          icon={<Target size={22} />}
          label="আজকের সেশন"
          value={`${bn(sessions.filter((s) => s.date === today).length)} টি`}
          color="#b6ff00"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* বিষয়ভিত্তিক */}
        <Card color="#b6ff00">
          <SectionTitle icon={<BookMarked size={20} />} title="আজ কোন বিষয় কতক্ষণ" subtitle="পড়েছ বনাম রুটিনের পরিকল্পনা" color="#b6ff00" />
          {subjectRows.length === 0 ? (
            <Empty
              emoji="🌱"
              title="আজ এখনো পড়া শুরু হয়নি"
              hint="ফোকাস টাইমার চালাও অথবা হাতে সময় যোগ করো — এখানে হিসাব দেখা যাবে।"
              action={
                <button className="neon-btn mt-2" onClick={() => setTab("focus")}>
                  <Timer size={17} /> টাইমার চালু করো
                </button>
              }
            />
          ) : (
            <ul className="space-y-4">
              {subjectRows.map(({ s, done, plan }) => (
                <li key={s.id}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <SubjectChip subject={s} small />
                    <span className="text-sm text-white/80">
                      <b style={{ color: s.color }}>{fmtDurationShort(done)}</b>
                      {plan > 0 && <span className="text-violet-200/55"> / {fmtDurationShort(plan)}</span>}
                    </span>
                  </div>
                  <Bar value={plan > 0 ? done / plan : done / topDone} color={s.color} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* সাপ্তাহিক চার্ট */}
        <Card color="#00f0ff">
          <SectionTitle icon={<TrendingUp size={20} />} title="সাপ্তাহিক চার্ট" subtitle="গত ৭ দিনের পড়ার সময়" color="#00f0ff" />
          <div className="relative flex h-52 items-end gap-2 sm:gap-3">
            {/* লক্ষ্য রেখা */}
            <div className="pointer-events-none absolute inset-x-0 z-0 border-t border-dashed border-lime-300/60" style={{ bottom: `calc(1.75rem + 11.25rem * ${goal / chartMax})` }}>
              <span className="absolute -top-5 right-0 rounded bg-lime-300/15 px-1.5 text-[10px] text-lime-300">লক্ষ্য</span>
            </div>
            {week.map((d, i) => {
              const v = weekVals[i];
              const pct = Math.min(100, (v / chartMax) * 100);
              const isToday = d === today;
              return (
                <div key={d} className="relative z-10 flex h-full flex-1 flex-col items-center justify-end">
                  <div className="relative w-full flex-1">
                    {v > 0 && (
                      <span
                        className="absolute left-1/2 -translate-x-1/2 text-[10px] font-semibold whitespace-nowrap text-white/80 sm:text-xs"
                        style={{ bottom: `calc(${pct}% + 4px)` }}
                      >
                        {fmtDurationShort(v)}
                      </span>
                    )}
                    <div
                      className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[44px] rounded-t-lg transition-all duration-700"
                      style={{
                        height: `${Math.max(pct, v > 0 ? 3 : 1.5)}%`,
                        background: isToday
                          ? "linear-gradient(180deg,#ff2e97,#a855ff)"
                          : v > 0
                            ? "linear-gradient(180deg,#00f0ff,#3b82f6)"
                            : "rgba(255,255,255,0.08)",
                        boxShadow: v > 0 ? `0 0 16px ${isToday ? "rgba(255,46,151,0.7)" : "rgba(0,240,255,0.5)"}` : "none",
                      }}
                    />
                  </div>
                  <span className={`mt-2 h-5 text-[11px] sm:text-xs ${isToday ? "font-bold text-neon-pink" : "text-violet-200/60"}`}>
                    {DAY_SHORT[parseDate(d).getDay()]}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* আজকের রুটিন */}
        <Card color="#a855ff">
          <SectionTitle
            icon={<CalendarClock size={20} />}
            title="আজকের রুটিন"
            subtitle="ছোট টাইম টেবিল"
            color="#a855ff"
            right={
              <button className="ghost-btn !px-3 !py-1.5 !text-xs" onClick={() => setTab("routine")}>
                <Plus size={14} /> রুটিন
              </button>
            }
          />
          {todaySlots.length === 0 ? (
            <Empty
              emoji="🗓️"
              title="আজকের জন্য কোনো রুটিন নেই"
              hint="রুটিন ট্যাবে গিয়ে বিষয় ও সময় ঠিক করে নাও।"
              action={
                <button className="ghost-btn mt-2" onClick={() => setTab("routine")}>
                  রুটিন বানাও →
                </button>
              }
            />
          ) : (
            <ul className="space-y-2.5">
              {todaySlots.map((r) => {
                const s = getSubject(r.subjectId);
                const mins = slotMinutes(r.start, r.end);
                const status = nowMin >= timeToMin(r.end) ? "done" : nowMin >= timeToMin(r.start) ? "now" : "next";
                return (
                  <li
                    key={r.id}
                    className="flex items-center gap-3 rounded-xl border px-3 py-2.5"
                    style={{
                      borderColor: hexA(s.color, status === "now" ? 0.9 : 0.3),
                      background: hexA(s.color, status === "now" ? 0.14 : 0.05),
                      boxShadow: status === "now" ? `0 0 18px ${hexA(s.color, 0.45)}` : "none",
                      opacity: status === "done" ? 0.6 : 1,
                    }}
                  >
                    <span className="text-2xl">{s.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold" style={{ color: s.color }}>
                        {s.name}
                      </p>
                      <p className="text-xs text-violet-200/65">
                        {fmtTime(r.start)} – {fmtTime(r.end)} • {fmtDurationShort(mins)}
                      </p>
                    </div>
                    {status === "now" && <span className="animate-pulse rounded-full bg-lime-300/20 px-2 py-0.5 text-xs font-bold text-lime-300">এখন</span>}
                    {status === "done" && <span className="text-xs text-violet-200/50">✓ শেষ</span>}
                    {status !== "done" && (
                      <button className="ghost-btn !p-2" onClick={() => startSlot(r.subjectId, mins)} title="ফোকাস শুরু করো">
                        <Play size={15} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* দ্রুত সময় যোগ */}
        <Card color="#ff9500">
          <SectionTitle icon={<Plus size={20} />} title="দ্রুত সময় যোগ করো" subtitle="টাইমার ছাড়াই আজকের পড়া লিখে রাখো" color="#ff9500" />
          <ManualLogForm date={today} />
        </Card>
      </div>

      {/* অনলাইন ক্লাস — হোম সেকশনের নিচের অংশ */}
      <OnlineClasses />
    </div>
  );
}
