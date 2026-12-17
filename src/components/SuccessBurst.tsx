'use client';

import { useEffect, useState } from 'react';
import { TOOTH_PATH } from './ToothIcon';

const OFFSETS: [number, number, number][] = [
  [-70, -60, -18],
  [-30, -96, 14],
  [10, -104, 24],
  [46, -84, -10],
  [-90, -30, 6],
  [86, -34, -20],
  [0, -126, 8],
  [60, -110, 16]
];

export default function SuccessBurst({ trigger }: { trigger: string }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(true);
    const t = window.setTimeout(() => setOn(false), 1400);
    return () => window.clearTimeout(t);
  }, [trigger]);

  if (!on) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-24 z-40 flex justify-center" aria-hidden="true">
      <div className="relative h-2 w-2">
        {OFFSETS.map(([dx, dy, rot], i) => (
          <span
            key={i}
            className="absolute animate-burst"
            style={
              {
                '--dx': `${dx}px`,
                '--dy': `${dy}px`,
                '--rot': `${rot}deg`,
                animationDelay: `${i * 40}ms`
              } as React.CSSProperties
            }
          >
            <svg viewBox="0 0 100 120" width="16" height="19" aria-hidden="true">
              <path d={TOOTH_PATH} fill="#2E7BD6" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
