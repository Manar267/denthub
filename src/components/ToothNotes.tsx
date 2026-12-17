'use client';

import { useEffect, useState } from 'react';

export type ToothNote = { label: string; text: string };

export default function ToothNotes({ notes, intervalMs = 6000 }: { notes: ToothNote[]; intervalMs?: number }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (notes.length < 2) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setInterval(() => {
      setVisible(false);
      window.setTimeout(() => {
        setIndex((i) => (i + 1) % notes.length);
        setVisible(true);
      }, reduce ? 0 : 320);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [notes.length, intervalMs]);

  const note = notes[index];
  if (!note) return null;

  return (
    <div className="relative mt-1 min-h-[86px] rounded-2xl bg-white/85 px-4 py-3 shadow-softer">
      <div className={`transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}>
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-action">{note.label}</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink/75">{note.text}</p>
      </div>
      <div className="mt-2 flex gap-1">
        {notes.map((_, i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${i === index ? 'bg-action' : 'bg-line'}`}
          />
        ))}
      </div>
    </div>
  );
}
