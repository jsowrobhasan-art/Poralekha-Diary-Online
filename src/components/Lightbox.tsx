import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { bn } from "../lib/utils";

export function Lightbox({ images, start, onClose }: { images: string[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const n = images.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((x) => (x + 1) % n);
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [n, onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm" onClick={onClose}>
      <button className="ghost-btn absolute top-4 right-4 !p-2.5" onClick={onClose} aria-label="বন্ধ করো">
        <X size={20} />
      </button>
      {n > 1 && (
        <>
          <button
            className="ghost-btn absolute top-1/2 left-3 -translate-y-1/2 !p-3"
            onClick={(e) => {
              e.stopPropagation();
              setI((x) => (x - 1 + n) % n);
            }}
            aria-label="আগের ছবি"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            className="ghost-btn absolute top-1/2 right-3 -translate-y-1/2 !p-3"
            onClick={(e) => {
              e.stopPropagation();
              setI((x) => (x + 1) % n);
            }}
            aria-label="পরের ছবি"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}
      <img
        src={images[i]}
        alt={`ছবি ${bn(i + 1)}`}
        onClick={(e) => e.stopPropagation()}
        className="animate-pop max-h-[88vh] max-w-full rounded-xl border border-fuchsia-400/60 object-contain shadow-[0_0_40px_rgba(255,46,151,0.5)]"
      />
      {n > 1 && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-sm text-white/90">
          {bn(i + 1)} / {bn(n)}
        </div>
      )}
    </div>,
    document.body,
  );
}
