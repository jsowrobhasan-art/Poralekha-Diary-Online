import { DAY_NAMES, MONTH_NAMES } from "./constants";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** ইংরেজি সংখ্যাকে বাংলায় রূপান্তর */
export function bn(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

const pad = (n: number) => String(n).padStart(2, "0");

export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayStr(): string {
  return toDateStr(new Date());
}

export function parseDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(s: string, n: number): string {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

/** যেমন: "শনিবার, ১৫ মার্চ ২০২৫" */
export function fmtDateLong(s: string): string {
  const d = parseDate(s);
  return `${DAY_NAMES[d.getDay()]}, ${bn(d.getDate())} ${MONTH_NAMES[d.getMonth()]} ${bn(d.getFullYear())}`;
}

/** যেমন: "১৫ মার্চ" */
export function fmtDateShort(s: string): string {
  const d = parseDate(s);
  return `${bn(d.getDate())} ${MONTH_NAMES[d.getMonth()]}`;
}

/** ২ ঘণ্টা ৩০ মিনিট */
export function fmtDuration(min: number): string {
  const m = Math.round(min);
  if (m <= 0) return "০ মিনিট";
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${bn(r)} মিনিট`;
  if (r === 0) return `${bn(h)} ঘণ্টা`;
  return `${bn(h)} ঘণ্টা ${bn(r)} মিনিট`;
}

/** ছোট রূপ: ২ঘ ৩০মি */
export function fmtDurationShort(min: number): string {
  const m = Math.round(min);
  if (m <= 0) return "০মি";
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${bn(r)}মি`;
  if (r === 0) return `${bn(h)}ঘ`;
  return `${bn(h)}ঘ ${bn(r)}মি`;
}

/** "14:30" → "বিকাল ২:৩০" */
export function fmtTime(t: string): string {
  const [h, m] = t.split(":").map(Number);
  let period = "রাত";
  if (h >= 4 && h < 6) period = "ভোর";
  else if (h >= 6 && h < 12) period = "সকাল";
  else if (h >= 12 && h < 15) period = "দুপুর";
  else if (h >= 15 && h < 17) period = "বিকাল";
  else if (h >= 17 && h < 19) period = "সন্ধ্যা";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${bn(h12)}:${bn(pad(m))}`;
}

export function timeToMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function slotMinutes(start: string, end: string): number {
  let d = timeToMin(end) - timeToMin(start);
  if (d < 0) d += 24 * 60;
  return d;
}

/** সেকেন্ড → "২৫:০০" বা "১:০৫:০০" */
export function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0 ? `${bn(h)}:${bn(pad(m))}:${bn(pad(r))}` : `${bn(pad(m))}:${bn(pad(r))}`;
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h >= 4 && h < 6) return "শুভ ভোর";
  if (h >= 6 && h < 12) return "শুভ সকাল";
  if (h >= 12 && h < 15) return "শুভ দুপুর";
  if (h >= 15 && h < 17) return "শুভ বিকাল";
  if (h >= 17 && h < 19) return "শুভ সন্ধ্যা";
  return "শুভ রাত্রি";
}

export function hexA(hex: string, alpha: number): string {
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${a}`;
}

/** ছবি ছোট করে JPEG data URL বানায় — স্টোরেজ বাঁচাতে */
export function compressImage(file: File, maxSize = 1280, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas unsupported"));
        return;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const out = canvas.toDataURL("image/jpeg", quality);
      URL.revokeObjectURL(url);
      resolve(out);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image load failed"));
    };
    img.src = url;
  });
}

/** টাইমার শেষের বিপ শব্দ */
export function playBeep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const notes = [660, 880, 1100, 880, 1320];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      const t0 = ctx.currentTime + i * 0.22;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 0.22);
    });
    setTimeout(() => ctx.close(), 2000);
  } catch {
    /* ignore */
  }
}
