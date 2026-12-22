import type { Settings, Subject, TimerState } from "./types";

/** নিয়ন রঙের প্যালেট */
export const NEON_COLORS = [
  "#ff2e97", "#00f0ff", "#b6ff00", "#a855ff", "#ff9500",
  "#ffe600", "#3b82f6", "#ff4d4d", "#00ffa3",
];

export const SUBJECT_EMOJIS = ["📖", "🔤", "🧮", "🔬", "🌍", "🕌", "💻", "🧪", "⚛️", "📐", "🎨", "🎵", "🏛️", "📈", "🧬", "✍️", "💼", "📊"];

 /**
  * নবম-দশম শ্রেণির বাংলাদেশি সাধারণ শিক্ষা ধারার বিষয়সমূহ।
  * রুটিন/নোটে সব বিভাগের বিষয় রাখা হয়েছে; শিক্ষার্থী নিজের বিভাগের বিষয় ব্যবহার করতে পারবে।
  */
export const DEFAULT_SUBJECTS: Subject[] = [
  // সবার জন্য সাধারণ বিষয়
  { id: "bn", name: "বাংলা", emoji: "📖", color: "#ff2e97" },
  { id: "en", name: "ইংরেজি", emoji: "🔤", color: "#00f0ff" },
  { id: "math", name: "গণিত", emoji: "🧮", color: "#b6ff00" },
  { id: "bgs", name: "বাংলাদেশ ও বিশ্বপরিচয়", emoji: "🌍", color: "#ff9500" },
  { id: "rel", name: "ধর্ম ও নৈতিক শিক্ষা", emoji: "🕌", color: "#00ffa3" },
  { id: "ict", name: "তথ্য ও যোগাযোগ প্রযুক্তি (ICT)", emoji: "💻", color: "#3b82f6" },
  { id: "career", name: "ক্যারিয়ার শিক্ষা", emoji: "🧭", color: "#ffe600" },
  { id: "pe", name: "শারীরিক শিক্ষা, স্বাস্থ্যবিজ্ঞান ও খেলাধুলা", emoji: "⚽", color: "#ff4d4d" },

  // বাংলা ও ইংরেজি বই/পত্র
  { id: "bangla-lit", name: "বাংলা সাহিত্য", emoji: "📚", color: "#ff2e97" },
  { id: "bangla-sahopath", name: "বাংলা সহপাঠ", emoji: "📕", color: "#ff4d4d" },
  { id: "bangla-grammar", name: "বাংলা ভাষার ব্যাকরণ ও নির্মিতি", emoji: "✍️", color: "#a855ff" },
  { id: "english-for-today", name: "English For Today", emoji: "📘", color: "#00f0ff" },
  { id: "english-grammar", name: "English Grammar and Composition", emoji: "🔤", color: "#3b82f6" },

  // বিজ্ঞান বিভাগ
  { id: "physics", name: "পদার্থবিজ্ঞান", emoji: "⚛️", color: "#00f0ff" },
  { id: "chemistry", name: "রসায়ন", emoji: "🧪", color: "#b6ff00" },
  { id: "biology", name: "জীববিজ্ঞান", emoji: "🧬", color: "#00ffa3" },
  { id: "higher-math", name: "উচ্চতর গণিত", emoji: "📐", color: "#ffe600" },

  // মানবিক বিভাগ
  { id: "history", name: "বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা", emoji: "🏛️", color: "#ff9500" },
  { id: "geography", name: "ভূগোল ও পরিবেশ", emoji: "🌏", color: "#00ffa3" },
  { id: "economics", name: "অর্থনীতি", emoji: "📈", color: "#b6ff00" },
  { id: "civics", name: "পৌরনীতি ও নাগরিকতা", emoji: "⚖️", color: "#a855ff" },

  // ব্যবসায় শিক্ষা বিভাগ
  { id: "accounting", name: "হিসাববিজ্ঞান", emoji: "🧮", color: "#00f0ff" },
  { id: "finance", name: "ফিন্যান্স ও ব্যাংকিং", emoji: "🏦", color: "#b6ff00" },
  { id: "business-entrepreneurship", name: "ব্যবসায় উদ্যোগ", emoji: "💼", color: "#ff9500" },

  // প্রচলিত ঐচ্ছিক/চতুর্থ বিষয়
  { id: "agriculture", name: "কৃষিশিক্ষা", emoji: "🌱", color: "#00ffa3" },
  { id: "home-science", name: "গার্হস্থ্যবিজ্ঞান", emoji: "🏠", color: "#ff2e97" },
  { id: "arts-crafts", name: "চারু ও কারুকলা", emoji: "🎨", color: "#a855ff" },
  { id: "music", name: "সংগীত", emoji: "🎵", color: "#ff2e97" },
  { id: "arabic", name: "আরবি", emoji: "📜", color: "#00ffa3" },
  { id: "sanskrit", name: "সংস্কৃত", emoji: "📜", color: "#ff9500" },
  { id: "pali", name: "পালি", emoji: "📜", color: "#ffe600" },
  { id: "tribal-language", name: "ক্ষুদ্র নৃগোষ্ঠীর ভাষা ও সংস্কৃতি", emoji: "🌐", color: "#3b82f6" },
  { id: "basic-trade", name: "বেসিক ট্রেড", emoji: "🛠️", color: "#ff4d4d" },
];

export const DEFAULT_SETTINGS: Settings = { name: "", goalMinutes: 180 };

export const DEFAULT_TIMER: TimerState = {
  kind: "focus",
  subjectId: "bn",
  totalSec: 25 * 60,
  status: "idle",
  endAt: null,
  remainingSec: 25 * 60,
};

export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];
export const DAY_NAMES = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
export const DAY_SHORT = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"];
export const MONTH_NAMES = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

export const QUOTES = [
  "আজকের পরিশ্রম, আগামীকালের সাফল্য। 🚀",
  "ছোট ছোট পদক্ষেপই বড় স্বপ্নের পথ। ✨",
  "মনোযোগ হলো সবচেয়ে বড় সুপারপাওয়ার! ⚡",
  "যে শেখে, সে-ই এগিয়ে যায়। 📚",
  "প্রতিদিন একটু একটু করে — তুমি পারবেই! 💪",
  "ফোনটা দূরে রাখো, স্বপ্নটা কাছে টানো। 🎯",
  "সময়ের মূল্য দাও, সময় তোমাকে মূল্যবান করবে। ⏳",
  "আজ যা শিখলে, কাল তা-ই তোমার শক্তি। 🔥",
  "থেমো না — ধারাবাহিকতাই সাফল্যের চাবিকাঠি। 🗝️",
  "পড়া মানেই নতুন একটি দুনিয়া আবিষ্কার। 🌌",
];
export const DURATION_PRESETS = [15, 25, 45, 60, 90];
