import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useApp } from "../context/AppContext";
import { SubjectChip } from "./ui";
import { bn, fmtDuration } from "../lib/utils";

const QUICK = [15, 30, 45, 60, 90, 120];

/** হাতে-কলমে পড়ার সময় যোগ করার ফর্ম */
export function ManualLogForm({ date }: { date: string }) {
  const { subjects, addSession } = useApp();
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [minutes, setMinutes] = useState(30);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!subjects.some((s) => s.id === subjectId)) setSubjectId(subjects[0]?.id ?? "");
  }, [subjects, subjectId]);

  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(false), 1800);
    return () => window.clearTimeout(t);
  }, [done]);

  const submit = () => {
    if (!subjectId || minutes < 1) return;
    addSession({ date, subjectId, minutes: Math.round(minutes), source: "manual" });
    setDone(true);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="lbl">কোন বিষয় পড়েছ?</label>
        <div className="flex flex-wrap gap-2">
          {subjects.map((s) => (
            <SubjectChip key={s.id} subject={s} small active={s.id === subjectId} onClick={() => setSubjectId(s.id)} />
          ))}
        </div>
      </div>

      <div>
        <label className="lbl">
          কতক্ষণ? <span className="font-bold text-neon-lime">{fmtDuration(minutes)}</span>
        </label>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {QUICK.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setMinutes(q)}
              className="ghost-btn !px-2.5 !py-1 !text-xs"
              style={minutes === q ? { borderColor: "#b6ff00", color: "#b6ff00", boxShadow: "0 0 12px rgba(182,255,0,0.4)" } : undefined}
            >
              {q >= 60 && q % 60 === 0 ? `${bn(q / 60)} ঘণ্টা` : `${bn(q)} মি.`}
            </button>
          ))}
        </div>
        <input
          type="number"
          inputMode="numeric"
          className="field"
          min={1}
          max={720}
          value={minutes || ""}
          onChange={(e) => setMinutes(Math.min(720, Math.max(0, Number(e.target.value))))}
          placeholder="মিনিট লেখো"
        />
      </div>

      <button className="neon-btn w-full" onClick={submit} disabled={!subjectId || minutes < 1}>
        {done ? (
          "✓ যোগ হয়েছে!"
        ) : (
          <>
            <Plus size={18} /> সময় যোগ করো
          </>
        )}
      </button>
    </div>
  );
}
