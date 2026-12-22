import { useCallback, useEffect, useRef, useState } from "react";
import type { FinishedInfo, StudySession, TimerKind, TimerState } from "./types";
import { DEFAULT_TIMER } from "./constants";
import { useLocalStorage } from "./storage";
import { fmtClock, playBeep, todayStr } from "./utils";

type AddSession = (s: Omit<StudySession, "id" | "createdAt">) => void;

function calcRemaining(t: TimerState): number {
  if (t.status === "running" && t.endAt) {
    return Math.max(0, Math.ceil((t.endAt - Date.now()) / 1000));
  }
  return t.remainingSec;
}

export function useTimer(addSession: AddSession) {
  const [t, setT] = useLocalStorage<TimerState>("pd_timer_v1", DEFAULT_TIMER);
  const [remaining, setRemaining] = useState(() => calcRemaining(t));
  const [finished, setFinished] = useState<FinishedInfo | null>(null);

  const tRef = useRef(t);
  tRef.current = t;
  const addRef = useRef(addSession);
  addRef.current = addSession;

  const complete = useCallback(() => {
    const cur = tRef.current;
    const minutes = Math.max(1, Math.round(cur.totalSec / 60));
    if (cur.kind === "focus") {
      addRef.current({ date: todayStr(), subjectId: cur.subjectId, minutes, source: "timer" });
    }
    playBeep();
    setFinished({ kind: cur.kind, minutes, subjectId: cur.subjectId, early: false });
    setT({ ...cur, status: "idle", endAt: null, remainingSec: cur.totalSec });
  }, [setT]);

  // টিক
  useEffect(() => {
    setRemaining(calcRemaining(t));
    if (t.status !== "running") return;
    const id = window.setInterval(() => {
      const r = calcRemaining(tRef.current);
      setRemaining(r);
      if (r <= 0) {
        window.clearInterval(id);
        complete();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [t.status, t.endAt, t.totalSec, t.remainingSec, complete]);

  // ট্যাব টাইটেলে সময় দেখানো
  useEffect(() => {
    const base = "পড়ালেখা ডায়েরি — নিয়ন স্টাডি প্ল্যানার | Made By Jackie";
    if (t.status === "running") {
      document.title = `${t.kind === "focus" ? "📖" : "☕"} ${fmtClock(remaining)} • পড়ালেখা ডায়েরি`;
    } else {
      document.title = base;
    }
  }, [t.status, t.kind, remaining]);

  const configure = useCallback(
    (opts: { subjectId?: string; minutes?: number; kind?: TimerKind }) => {
      setT((cur) => {
        if (cur.status !== "idle") return cur;
        const totalSec = opts.minutes ? Math.max(1, Math.round(opts.minutes)) * 60 : cur.totalSec;
        return {
          ...cur,
          kind: opts.kind ?? cur.kind,
          subjectId: opts.subjectId ?? cur.subjectId,
          totalSec,
          remainingSec: totalSec,
        };
      });
    },
    [setT],
  );

  const start = useCallback(() => {
    setFinished(null);
    setT((cur) => ({
      ...cur,
      status: "running",
      endAt: Date.now() + cur.remainingSec * 1000,
    }));
  }, [setT]);

  const pause = useCallback(() => {
    setT((cur) => ({
      ...cur,
      status: "paused",
      remainingSec: calcRemaining(cur),
      endAt: null,
    }));
  }, [setT]);

  const reset = useCallback(() => {
    setT((cur) => ({ ...cur, status: "idle", endAt: null, remainingSec: cur.totalSec }));
  }, [setT]);

  /** সময় শেষের আগেই থামিয়ে যতটুকু পড়েছে ততটুকু সেভ করা */
  const finishEarly = useCallback(() => {
    const cur = tRef.current;
    const left = calcRemaining(cur);
    const elapsed = cur.totalSec - left;
    let saved = 0;
    if (cur.kind === "focus" && elapsed >= 30) {
      saved = Math.max(1, Math.round(elapsed / 60));
      addRef.current({ date: todayStr(), subjectId: cur.subjectId, minutes: saved, source: "timer" });
    }
    setFinished({ kind: cur.kind, minutes: saved, subjectId: cur.subjectId, early: true });
    setT({ ...cur, status: "idle", endAt: null, remainingSec: cur.totalSec });
  }, [setT]);

  const dismissFinished = useCallback(() => setFinished(null), []);

  return {
    state: t,
    remaining,
    finished,
    configure,
    start,
    pause,
    reset,
    finishEarly,
    dismissFinished,
  };
}

export type TimerApi = ReturnType<typeof useTimer>;
