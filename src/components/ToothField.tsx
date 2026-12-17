'use client';

import { useEffect, useRef } from 'react';
import { TOOTH_PATH } from './ToothIcon';

type Shape = {
  left: string;
  top: string;
  width: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: 'a' | 'b' | 'c';
  rotate: number;
  depth: number;
};

const SHAPES: Shape[] = [
  { left: '4%', top: '8%', width: 120, opacity: 0.2, duration: 34, delay: -2, drift: 'a', rotate: -14, depth: 1 },
  { left: '86%', top: '5%', width: 96, opacity: 0.17, duration: 38, delay: -6, drift: 'b', rotate: 16, depth: 0.7 },
  { left: '46%', top: '2%', width: 54, opacity: 0.14, duration: 26, delay: -9, drift: 'c', rotate: 8, depth: 1.4 },
  { left: '10%', top: '58%', width: 150, opacity: 0.22, duration: 40, delay: -3, drift: 'b', rotate: 10, depth: 0.6 },
  { left: '74%', top: '66%', width: 88, opacity: 0.16, duration: 30, delay: -7, drift: 'a', rotate: -9, depth: 1.2 },
  { left: '92%', top: '38%', width: 132, opacity: 0.24, duration: 28, delay: -12, drift: 'c', rotate: 20, depth: 0.8 },
  { left: '28%', top: '86%', width: 76, opacity: 0.18, duration: 33, delay: -5, drift: 'a', rotate: -6, depth: 1.1 },
  { left: '58%', top: '30%', width: 44, opacity: 0.14, duration: 22, delay: -4, drift: 'b', rotate: 12, depth: 1.6 },
  { left: '2%', top: '34%', width: 64, opacity: 0.2, duration: 31, delay: -8, drift: 'c', rotate: -18, depth: 1.3 },
  { left: '64%', top: '90%', width: 160, opacity: 0.15, duration: 42, delay: -1, drift: 'b', rotate: 5, depth: 0.5 },
  { left: '20%', top: '20%', width: 40, opacity: 0.16, duration: 24, delay: -10, drift: 'a', rotate: 22, depth: 1.8 },
  { left: '38%', top: '64%', width: 52, opacity: 0.15, duration: 27, delay: -11, drift: 'c', rotate: -10, depth: 1.5 },
  { left: '80%', top: '22%', width: 58, opacity: 0.18, duration: 29, delay: -5, drift: 'a', rotate: 14, depth: 1.1 },
  { left: '52%', top: '78%', width: 100, opacity: 0.17, duration: 36, delay: -3, drift: 'b', rotate: -12, depth: 0.9 }
];

export default function ToothField() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let running = true;

    const teeth = Array.from(root.querySelectorAll<HTMLElement>('[data-depth]'));

    const render = () => {
      raf = 0;
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      teeth.forEach((el) => {
        const depth = Number(el.dataset.depth ?? 1);
        el.style.setProperty('--px', `${(currentX * depth * 16).toFixed(2)}px`);
        el.style.setProperty('--py', `${(currentY * depth * 12).toFixed(2)}px`);
      });
    };

    const schedule = () => {
      if (!raf && running) raf = requestAnimationFrame(render);
    };

    const onMove = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      targetY = (event.clientY / window.innerHeight - 0.5) * 2;
      schedule();
    };

    const onVisibility = () => {
      running = document.visibilityState === 'visible';
      if (!running && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      root.classList.toggle('tooth-field-paused', !running);
    };

    const applyReducedMotion = () => {
      root.classList.toggle('tooth-field-static', reduced.matches);
    };

    applyReducedMotion();
    reduced.addEventListener('change', applyReducedMotion);
    document.addEventListener('visibilitychange', onVisibility);

    if (!reduced.matches) {
      window.addEventListener('pointermove', onMove, { passive: true });
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener('change', applyReducedMotion);
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="tooth-field pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {SHAPES.map((s, i) => (
        <div
          key={i}
          data-depth={s.depth}
          className="tooth-parallax absolute"
          style={{ left: s.left, top: s.top, width: s.width, opacity: s.opacity }}
        >
          <div
            className={`tooth-drift-${s.drift}`}
            style={{ animationDuration: `${s.duration}s`, animationDelay: `${s.delay}s` }}
          >
            <svg
              viewBox="0 0 100 120"
              width={s.width}
              height={s.width * 1.2}
              style={{ transform: `rotate(${s.rotate}deg)` }}
              aria-hidden="true"
            >
              <path d={TOOTH_PATH} fill="#2E7BD6" />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}
