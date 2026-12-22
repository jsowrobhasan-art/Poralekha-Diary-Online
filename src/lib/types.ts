export type TabKey = "home" | "focus" | "routine" | "notes" | "log";

export interface Subject {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

/** সাপ্তাহিক রুটিনের একটি স্লট। day: 0 = রবিবার ... 6 = শনিবার (JS getDay) */
export interface RoutineSlot {
  id: string;
  day: number;
  subjectId: string;
  start: string; // "HH:MM"
  end: string; // "HH:MM"
}

export interface StudySession {
  id: string;
  date: string; // "YYYY-MM-DD"
  subjectId: string;
  minutes: number;
  source: "timer" | "manual";
  createdAt: number;
}

export interface Note {
  id: string;
  date: string; // "YYYY-MM-DD"
  subjectId: string;
  title: string;
  text: string;
  images: string[]; // data URLs
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  name: string;
  goalMinutes: number;
}

export type TimerKind = "focus" | "break";

export interface TimerState {
  kind: TimerKind;
  subjectId: string;
  totalSec: number;
  status: "idle" | "running" | "paused";
  endAt: number | null;
  remainingSec: number;
}

export interface FinishedInfo {
  kind: TimerKind;
  minutes: number;
  subjectId: string;
  early: boolean;
}
