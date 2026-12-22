import { useEffect, useState } from "react";
import { Modal } from "./ui";
import { useApp } from "../context/AppContext";
import { bn, fmtDuration } from "../lib/utils";

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, setSettings } = useApp();
  const [name, setName] = useState(settings.name);
  const [goal, setGoal] = useState(settings.goalMinutes);

  useEffect(() => {
    if (open) {
      setName(settings.name);
      setGoal(settings.goalMinutes);
    }
  }, [open, settings]);

  const save = () => {
    setSettings({ name: name.trim(), goalMinutes: goal });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="⚙️ সেটিংস" color="#00f0ff">
      <div className="space-y-5">
        <div>
          <label className="lbl">তোমার নাম</label>
          <input className="field" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="যেমন: রাহুল" />
        </div>
        <div>
          <label className="lbl">
            প্রতিদিনের পড়ার লক্ষ্য: <span className="font-bold text-neon-cyan">{fmtDuration(goal)}</span>
          </label>
          <input
            type="range"
            min={30}
            max={720}
            step={15}
            value={goal}
            onChange={(e) => setGoal(Number(e.target.value))}
            className="w-full cursor-pointer accent-fuchsia-500"
          />
          <div className="mt-1 flex justify-between text-xs text-violet-200/50">
            <span>{bn(30)} মিনিট</span>
            <span>{bn(12)} ঘণ্টা</span>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button className="ghost-btn" onClick={onClose}>
            বাতিল
          </button>
          <button className="neon-btn" onClick={save}>
            সেভ করো ✓
          </button>
        </div>
      </div>
    </Modal>
  );
}
