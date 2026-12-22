import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Note, RoutineSlot, Settings, StudySession, Subject, TabKey } from "../lib/types";
import { DEFAULT_SETTINGS, DEFAULT_SUBJECTS } from "../lib/constants";
import { useIDBState, useLocalStorage } from "../lib/storage";
import { useTimer, type TimerApi } from "../lib/useTimer";
import { uid } from "../lib/utils";

const UNKNOWN_SUBJECT: Subject = { id: "unknown", name: "অন্যান্য", emoji: "📌", color: "#c9b8ff" };

interface SaveNoteInput {
  id?: string;
  date: string;
  subjectId: string;
  title: string;
  text: string;
  images: string[];
}

interface AppCtx {
  tab: TabKey;
  setTab: (t: TabKey) => void;

  subjects: Subject[];
  getSubject: (id: string) => Subject;
  addSubject: (name: string, emoji: string, color: string) => void;
  removeSubject: (id: string) => void;

  routines: RoutineSlot[];
  addRoutines: (slots: Omit<RoutineSlot, "id">[]) => void;
  removeRoutine: (id: string) => void;

  sessions: StudySession[];
  addSession: (s: Omit<StudySession, "id" | "createdAt">) => void;
  removeSession: (id: string) => void;

  notes: Note[];
  notesReady: boolean;
  storageError: boolean;
  saveNote: (n: SaveNoteInput) => void;
  removeNote: (id: string) => void;

  settings: Settings;
  setSettings: (s: Settings) => void;

  timer: TimerApi;
}

const Ctx = createContext<AppCtx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<TabKey>("home");
  const [subjects, setSubjects] = useLocalStorage<Subject[]>("pd_subjects_v1", DEFAULT_SUBJECTS);

  // পুরোনো ইনস্টলেশনেও নতুন বিষয়গুলো যোগ হবে; আগের নোট/রুটিন ও কাস্টম বিষয় অক্ষত থাকবে।
  useEffect(() => {
    setSubjects((current) => {
      const normalized = current.map((subject) =>
        subject.id === "sci" && subject.name === "বিজ্ঞান"
          ? { ...subject, name: "সাধারণ বিজ্ঞান" }
          : subject,
      );
      const existingIds = new Set(normalized.map((subject) => subject.id));
      const missing = DEFAULT_SUBJECTS.filter((subject) => !existingIds.has(subject.id));
      return missing.length || normalized.some((subject, index) => subject !== current[index])
        ? [...normalized, ...missing]
        : current;
    });
  }, [setSubjects]);
  const [routines, setRoutines] = useLocalStorage<RoutineSlot[]>("pd_routines_v1", []);
  const [sessions, setSessions] = useLocalStorage<StudySession[]>("pd_sessions_v1", []);
  const [settings, setSettings] = useLocalStorage<Settings>("pd_settings_v1", DEFAULT_SETTINGS);
  const [notes, setNotes, notesReady, storageError] = useIDBState<Note[]>("pd_notes_v1", []);

  const getSubject = useCallback(
    (id: string) => subjects.find((s) => s.id === id) ?? UNKNOWN_SUBJECT,
    [subjects],
  );

  const addSubject = useCallback(
    (name: string, emoji: string, color: string) => {
      setSubjects((cur) => [...cur, { id: uid(), name: name.trim(), emoji, color }]);
    },
    [setSubjects],
  );

  const removeSubject = useCallback(
    (id: string) => {
      setSubjects((cur) => (cur.length > 1 ? cur.filter((s) => s.id !== id) : cur));
      setRoutines((cur) => cur.filter((r) => r.subjectId !== id));
    },
    [setSubjects, setRoutines],
  );

  const addRoutines = useCallback(
    (slots: Omit<RoutineSlot, "id">[]) => {
      setRoutines((cur) => [...cur, ...slots.map((s) => ({ ...s, id: uid() }))]);
    },
    [setRoutines],
  );

  const removeRoutine = useCallback(
    (id: string) => setRoutines((cur) => cur.filter((r) => r.id !== id)),
    [setRoutines],
  );

  const addSession = useCallback(
    (s: Omit<StudySession, "id" | "createdAt">) => {
      setSessions((cur) => [...cur, { ...s, id: uid(), createdAt: Date.now() }]);
    },
    [setSessions],
  );

  const removeSession = useCallback(
    (id: string) => setSessions((cur) => cur.filter((s) => s.id !== id)),
    [setSessions],
  );

  const saveNote = useCallback(
    (n: SaveNoteInput) => {
      const now = Date.now();
      setNotes((cur) => {
        if (n.id && cur.some((x) => x.id === n.id)) {
          return cur.map((x) =>
            x.id === n.id
              ? { ...x, date: n.date, subjectId: n.subjectId, title: n.title, text: n.text, images: n.images, updatedAt: now }
              : x,
          );
        }
        return [
          { id: uid(), date: n.date, subjectId: n.subjectId, title: n.title, text: n.text, images: n.images, createdAt: now, updatedAt: now },
          ...cur,
        ];
      });
    },
    [setNotes],
  );

  const removeNote = useCallback((id: string) => setNotes((cur) => cur.filter((n) => n.id !== id)), [setNotes]);

  const timer = useTimer(addSession);

  const value = useMemo<AppCtx>(
    () => ({
      tab,
      setTab,
      subjects,
      getSubject,
      addSubject,
      removeSubject,
      routines,
      addRoutines,
      removeRoutine,
      sessions,
      addSession,
      removeSession,
      notes,
      notesReady,
      storageError,
      saveNote,
      removeNote,
      settings,
      setSettings,
      timer,
    }),
    [
      tab,
      subjects,
      getSubject,
      addSubject,
      removeSubject,
      routines,
      addRoutines,
      removeRoutine,
      sessions,
      addSession,
      removeSession,
      notes,
      notesReady,
      storageError,
      saveNote,
      removeNote,
      settings,
      setSettings,
      timer,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useApp must be used inside AppProvider");
  return c;
}
