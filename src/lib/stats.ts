import { useEffect, useState } from "react";
import type { StudySession } from "./types";
import { addDays, todayStr } from "./utils";

export function minutesByDate(sessions: StudySession[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const s of sessions) map[s.date] = (map[s.date] ?? 0) + s.minutes;
  return map;
}

export function minutesBySubject(sessions: StudySession[], date: string): Record<string, number> {
  const map: Record<string, number> = {};
  for (const s of sessions) {
    if (s.date === date) map[s.subjectId] = (map[s.subjectId] ?? 0) + s.minutes;
  }
  return map;
}

/** টানা কত দিন পড়া হয়েছে */
export function calcStreak(byDate: Record<string, number>): number {
  let d = todayStr();
  if (!byDate[d]) d = addDays(d, -1);
  let n = 0;
  while (byDate[d] && byDate[d] > 0) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function lastNDays(n: number, end = todayStr()): string[] {
  return Array.from({ length: n }, (_, i) => addDays(end, -(n - 1 - i)));
}

/** নির্দিষ্ট সময় পর পর রি-রেন্ডার করার জন্য */
export function useNow(intervalMs = 30000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
