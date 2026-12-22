import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, Trash2, X } from "lucide-react";
import { cn } from "../utils/cn";
import { hexA } from "../lib/utils";
import type { Subject } from "../lib/types";

/* ---------- Card ---------- */
export function Card({
  color,
  className,
  children,
  style,
  onClick,
}: {
  color?: string;
  className?: string;
  children: ReactNode;
  style?: CSSProperties;
  onClick?: () => void;
}) {
  const neon: CSSProperties | undefined = color
    ? {
        borderColor: hexA(color, 0.55),
        boxShadow: `0 0 22px ${hexA(color, 0.22)}, inset 0 0 28px ${hexA(color, 0.06)}`,
      }
    : undefined;
  return (
    <div className={cn("glass p-4 sm:p-5", className)} style={{ ...neon, ...style }} onClick={onClick}>
      {children}
    </div>
  );
}

/* ---------- Section title ---------- */
export function SectionTitle({
  icon,
  title,
  subtitle,
  color = "#00f0ff",
  right,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  color?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {icon && (
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
            style={{
              color,
              background: hexA(color, 0.12),
              border: `1px solid ${hexA(color, 0.5)}`,
              boxShadow: `0 0 16px ${hexA(color, 0.35)}`,
            }}
          >
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="font-display text-xl leading-tight font-bold text-white sm:text-2xl">{title}</h2>
          {subtitle && <p className="truncate text-sm text-violet-200/60">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

/* ---------- Subject chip ---------- */
export function SubjectChip({
  subject,
  active,
  onClick,
  small,
}: {
  subject: Subject;
  active?: boolean;
  onClick?: () => void;
  small?: boolean;
}) {
  const c = subject.color;
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium transition-all",
        small ? "px-2.5 py-0.5 text-xs" : "px-3.5 py-1.5 text-sm",
        onClick && "cursor-pointer hover:-translate-y-0.5",
      )}
      style={{
        color: active ? "#07030f" : c,
        background: active ? c : hexA(c, 0.12),
        border: `1px solid ${hexA(c, active ? 1 : 0.5)}`,
        boxShadow: active ? `0 0 18px ${hexA(c, 0.7)}` : `0 0 10px ${hexA(c, 0.15)}`,
      }}
    >
      <span>{subject.emoji}</span>
      <span>{subject.name}</span>
    </Tag>
  );
}

/* ---------- Confirm delete button ---------- */
export function ConfirmButton({
  onConfirm,
  label,
  className,
  iconOnly,
}: {
  onConfirm: () => void;
  label?: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const click = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (armed) {
      window.clearTimeout(timer.current);
      setArmed(false);
      onConfirm();
    } else {
      setArmed(true);
      timer.current = window.setTimeout(() => setArmed(false), 3000);
    }
  };

  return (
    <button
      type="button"
      onClick={click}
      title={armed ? "আবার চাপলে মুছে যাবে" : "মুছে ফেলো"}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-all",
        armed
          ? "animate-pop border-red-400 bg-red-500/25 text-red-200 shadow-[0_0_16px_rgba(255,77,77,0.6)]"
          : "border-white/10 bg-white/5 text-rose-300/80 hover:border-red-400/70 hover:text-red-300",
        className,
      )}
    >
      {armed ? <Check size={15} /> : <Trash2 size={15} />}
      {!iconOnly && <span>{armed ? "নিশ্চিত?" : (label ?? "মুছুন")}</span>}
      {iconOnly && armed && <span className="text-xs">নিশ্চিত?</span>}
    </button>
  );
}

/* ---------- Modal ---------- */
export function Modal({
  open,
  onClose,
  title,
  children,
  color = "#a855ff",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  color?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] grid place-items-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className="animate-pop relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border bg-[#0d0620] p-5"
        style={{ borderColor: hexA(color, 0.7), boxShadow: `0 0 40px ${hexA(color, 0.4)}` }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-white">{title}</h3>
          <button className="ghost-btn !p-2" onClick={onClose} aria-label="বন্ধ করো">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Progress ring ---------- */
export function Ring({
  size = 180,
  stroke = 14,
  progress,
  color,
  color2,
  children,
  glow = true,
}: {
  size?: number;
  stroke?: number;
  progress: number;
  color: string;
  color2?: string;
  children?: ReactNode;
  glow?: boolean;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.min(1, Math.max(0, progress));
  const gid = useRef("g" + Math.random().toString(36).slice(2, 8)).current;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={cn("-rotate-90", glow && "ring-glow")}
        style={{ ["--c" as string]: color } as CSSProperties}
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor={color2 ?? color} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - p)}
          style={{ transition: "stroke-dashoffset 0.4s ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

/* ---------- Progress bar ---------- */
export function Bar({ value, color, height = 10 }: { value: number; color: string; height?: number }) {
  const v = Math.min(1, Math.max(0, value));
  return (
    <div className="w-full overflow-hidden rounded-full bg-white/8" style={{ height }}>
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{
          width: `${v * 100}%`,
          background: `linear-gradient(90deg, ${hexA(color, 0.7)}, ${color})`,
          boxShadow: `0 0 12px ${hexA(color, 0.8)}`,
        }}
      />
    </div>
  );
}

/* ---------- Empty state ---------- */
export function Empty({ emoji, title, hint, action }: { emoji: string; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-8 text-center">
      <div className="text-4xl">{emoji}</div>
      <p className="font-semibold text-white/90">{title}</p>
      {hint && <p className="max-w-xs text-sm text-violet-200/55">{hint}</p>}
      {action}
    </div>
  );
}
