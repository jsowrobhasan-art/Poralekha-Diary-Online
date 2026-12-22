import { useMemo, useRef, useState } from "react";
import { Camera, Image as ImageIcon, Loader2, NotebookPen, Pencil, Save, Search, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Card, ConfirmButton, Empty, SectionTitle, SubjectChip } from "../components/ui";
import { Lightbox } from "../components/Lightbox";
import { bn, compressImage, fmtDateLong, fmtDateShort, hexA, todayStr } from "../lib/utils";
import { cn } from "../utils/cn";
import type { Note } from "../lib/types";

const MAX_IMAGES = 12;
const LONG_TEXT = 260;

export function Notes() {
  const { notes, notesReady, storageError, saveNote, removeNote, subjects, getSubject } = useApp();

  // এডিটর
  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState(todayStr());
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  // ফিল্টার
  const [q, setQ] = useState("");
  const [fSubject, setFSubject] = useState("all");
  const [fDate, setFDate] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);
  const [box, setBox] = useState<{ images: string[]; start: number } | null>(null);

  const effSubject = subjects.some((s) => s.id === subjectId) ? subjectId : (subjects[0]?.id ?? "");
  const canSave = !busy && (title.trim() || text.trim() || images.length > 0);

  const flash = (m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg(""), 2200);
  };

  const onFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      flash(`⚠️ একটি নোটে সর্বোচ্চ ${bn(MAX_IMAGES)}টি ছবি দেওয়া যাবে`);
      return;
    }
    setBusy(true);
    const out: string[] = [];
    for (const f of Array.from(files).slice(0, room)) {
      try {
        out.push(await compressImage(f));
      } catch {
        /* অচল ফাইল বাদ */
      }
    }
    setImages((cur) => [...cur, ...out]);
    setBusy(false);
    if (galleryRef.current) galleryRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setText("");
    setImages([]);
  };

  const submit = () => {
    if (!canSave) return;
    saveNote({ id: editingId ?? undefined, date, subjectId: effSubject, title: title.trim(), text: text.trim(), images });
    flash(editingId ? "✓ নোট আপডেট হয়েছে!" : "✓ নোট সেভ হয়েছে!");
    resetForm();
  };

  const startEdit = (n: Note) => {
    setEditingId(n.id);
    setDate(n.date);
    setSubjectId(n.subjectId);
    setTitle(n.title);
    setText(n.text);
    setImages(n.images);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return notes
      .filter((n) => (fSubject === "all" ? true : n.subjectId === fSubject))
      .filter((n) => (fDate ? n.date === fDate : true))
      .filter((n) => (term ? (n.title + " " + n.text).toLowerCase().includes(term) : true))
      .sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1));
  }, [notes, q, fSubject, fDate]);

  const toggleExpand = (id: string) => setExpanded((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  return (
    <div className="animate-rise">
      {storageError && (
        <div className="mb-4 rounded-xl border border-red-400/70 bg-red-500/15 px-4 py-3 text-sm text-red-200">
          ⚠️ ব্রাউজারের স্টোরেজে সেভ করা যাচ্ছে না। জায়গা ফাঁকা করো বা কিছু পুরোনো ছবি মুছে ফেলো।
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* এডিটর */}
        <div className="lg:col-span-2">
          <Card color="#a855ff" className="lg:sticky lg:top-24">
            <SectionTitle
              icon={<NotebookPen size={20} />}
              title={editingId ? "নোট এডিট করো" : "নতুন নোট লেখো"}
              subtitle="লেখা + ছবি — সব একসাথে"
              color="#a855ff"
              right={
                editingId ? (
                  <button className="ghost-btn !px-2.5 !py-1.5 !text-xs" onClick={resetForm}>
                    <X size={14} /> বাতিল
                  </button>
                ) : undefined
              }
            />
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div>
                  <label className="lbl">তারিখ</label>
                  <input type="date" className="field" value={date} max={todayStr()} onChange={(e) => setDate(e.target.value || todayStr())} />
                </div>
                <div>
                  <label className="lbl">শিরোনাম</label>
                  <input className="field" placeholder="যেমন: দ্বিঘাত সমীকরণ" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="lbl">বিষয়</label>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((s) => (
                    <SubjectChip key={s.id} subject={s} small active={s.id === effSubject} onClick={() => setSubjectId(s.id)} />
                  ))}
                </div>
              </div>

              <div>
                <label className="lbl">আজ কী কী পড়লে?</label>
                <textarea className="field" placeholder="এখানে নোট লেখো… গুরুত্বপূর্ণ সূত্র, শব্দার্থ, প্রশ্ন, যা মনে রাখতে চাও 📝" value={text} onChange={(e) => setText(e.target.value)} rows={6} />
              </div>

              <div>
                <label className="lbl">
                  ছবি যোগ করো ({bn(images.length)}/{bn(MAX_IMAGES)})
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" className="ghost-btn !py-3" onClick={() => galleryRef.current?.click()} disabled={busy}>
                    <ImageIcon size={17} /> গ্যালারি থেকে
                  </button>
                  <button type="button" className="ghost-btn !py-3" onClick={() => cameraRef.current?.click()} disabled={busy}>
                    <Camera size={17} /> ক্যামেরা
                  </button>
                </div>
                <input ref={galleryRef} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
                <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFiles(e.target.files)} />

                {busy && (
                  <p className="mt-2 flex items-center gap-2 text-sm text-neon-cyan">
                    <Loader2 size={16} className="animate-spin" /> ছবি প্রস্তুত হচ্ছে…
                  </p>
                )}

                {images.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {images.map((src, idx) => (
                      <div key={idx} className="group relative aspect-square overflow-hidden rounded-xl border border-violet-400/40">
                        <img src={src} alt={`ছবি ${bn(idx + 1)}`} className="h-full w-full cursor-zoom-in object-cover" onClick={() => setBox({ images, start: idx })} />
                        <button
                          type="button"
                          onClick={() => setImages((cur) => cur.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-black/70 text-white hover:bg-red-500"
                          aria-label="ছবি সরাও"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button className="neon-btn w-full" onClick={submit} disabled={!canSave || !notesReady}>
                <Save size={18} /> {editingId ? "আপডেট করো" : "নোট সেভ করো"}
              </button>
              {msg && <p className="animate-pop text-center text-sm font-semibold text-neon-lime">{msg}</p>}
            </div>
          </Card>
        </div>

        {/* নোটের তালিকা */}
        <div className="space-y-4 lg:col-span-3">
          <Card color="#00f0ff" className="!p-4">
            <div className="relative">
              <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-violet-200/50" />
              <input className="field !pl-10" placeholder="নোট খুঁজো…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="no-scrollbar -mx-2 mt-2 flex gap-2 overflow-x-auto px-2 py-2">
              <button
                onClick={() => setFSubject("all")}
                className="shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all"
                style={fSubject === "all" ? { background: "#fff", color: "#07030f", borderColor: "#fff", boxShadow: "0 0 16px rgba(255,255,255,0.5)" } : { borderColor: "rgba(255,255,255,0.2)", color: "#ddd" }}
              >
                সব বিষয়
              </button>
              {subjects.map((s) => (
                <div key={s.id} className="shrink-0">
                  <SubjectChip subject={s} small active={fSubject === s.id} onClick={() => setFSubject(fSubject === s.id ? "all" : s.id)} />
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input type="date" className="field !w-auto !py-1.5 text-sm" value={fDate} onChange={(e) => setFDate(e.target.value)} />
              <button className="ghost-btn !py-1.5 !text-xs" onClick={() => setFDate(todayStr())}>
                আজ
              </button>
              {fDate && (
                <button className="ghost-btn !py-1.5 !text-xs" onClick={() => setFDate("")}>
                  <X size={13} /> সব তারিখ
                </button>
              )}
              <span className="ml-auto text-sm text-violet-200/60">{bn(filtered.length)} টি নোট</span>
            </div>
          </Card>

          {!notesReady ? (
            <p className="flex items-center justify-center gap-2 py-10 text-violet-200/70">
              <Loader2 className="animate-spin" size={18} /> নোট লোড হচ্ছে…
            </p>
          ) : filtered.length === 0 ? (
            <Empty
              emoji={notes.length === 0 ? "📒" : "🔎"}
              title={notes.length === 0 ? "এখনো কোনো নোট নেই" : "কোনো নোট পাওয়া যায়নি"}
              hint={notes.length === 0 ? "বাঁ পাশের (বা উপরের) ফর্মে আজকের পড়া লিখে ছবি সহ সেভ করো।" : "ফিল্টার বা সার্চ বদলে দেখো।"}
            />
          ) : (
            filtered.map((n) => {
              const s = getSubject(n.subjectId);
              const long = n.text.length > LONG_TEXT;
              const open = expanded.includes(n.id);
              return (
                <Card key={n.id} color={s.color} className="animate-rise">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <SubjectChip subject={s} small />
                    <span className="text-xs text-violet-200/65" title={fmtDateLong(n.date)}>
                      📅 {fmtDateShort(n.date)}
                    </span>
                  </div>
                  {n.title && (
                    <h3 className="font-display mb-1.5 text-xl leading-snug font-bold" style={{ color: s.color, textShadow: `0 0 14px ${hexA(s.color, 0.5)}` }}>
                      {n.title}
                    </h3>
                  )}
                  {n.text && (
                    <>
                      <p className={cn("note-text text-[0.95rem] text-white/88", long && !open && "line-clamp-5")}>{n.text}</p>
                      {long && (
                        <button className="mt-1 cursor-pointer text-sm font-semibold text-neon-cyan hover:underline" onClick={() => toggleExpand(n.id)}>
                          {open ? "কম দেখাও ▲" : "আরও পড়ো ▼"}
                        </button>
                      )}
                    </>
                  )}
                  {n.images.length > 0 && (
                    <div className={cn("mt-3 grid gap-2", n.images.length === 1 ? "grid-cols-1" : "grid-cols-2 sm:grid-cols-3")}>
                      {n.images.map((src, idx) => (
                        <button
                          key={idx}
                          className={cn(
                            "cursor-zoom-in overflow-hidden rounded-xl border transition-transform hover:scale-[1.02]",
                            n.images.length === 1 ? "max-h-80 w-fit max-w-full justify-self-start" : "aspect-square",
                          )}
                          style={{ borderColor: hexA(s.color, 0.5), boxShadow: `0 0 14px ${hexA(s.color, 0.2)}` }}
                          onClick={() => setBox({ images: n.images, start: idx })}
                        >
                          <img src={src} alt={`নোটের ছবি ${bn(idx + 1)}`} loading="lazy" className={cn("w-full object-cover", n.images.length === 1 ? "max-h-80 object-contain" : "h-full")} />
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex justify-end gap-2">
                    <button className="ghost-btn !py-1.5" onClick={() => startEdit(n)}>
                      <Pencil size={14} /> এডিট
                    </button>
                    <ConfirmButton onConfirm={() => removeNote(n.id)} />
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>

      {box && <Lightbox images={box.images} start={box.start} onClose={() => setBox(null)} />}
    </div>
  );
}
