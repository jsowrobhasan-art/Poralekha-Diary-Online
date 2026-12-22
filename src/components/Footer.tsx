import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="mx-auto mt-10 max-w-6xl px-4 pb-6 text-center">
      <div className="mx-auto mb-4 h-px w-2/3 bg-gradient-to-r from-transparent via-fuchsia-500/60 to-transparent" />
      <p className="flex items-center justify-center gap-2 text-sm text-violet-200/70">
        <span>তৈরি করা হয়েছে</span>
        <Heart size={15} className="animate-pulse fill-neon-pink text-neon-pink" />
        <span>দিয়ে</span>
      </p>
      <p className="neon-text font-display mt-1 text-3xl font-extrabold sm:text-4xl">Made By Jackie</p>
      <p className="mt-1 text-xs text-violet-200/40">Creator • Jackie — পড়াশোনায় মনোযোগী হও, স্বপ্ন ছুঁয়ে ফেলো ✨</p>
    </footer>
  );
}
