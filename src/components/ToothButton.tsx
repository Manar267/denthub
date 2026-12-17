'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { TOOTH_PATH } from './ToothIcon';

type Variant = 'solid' | 'soft' | 'success';
type Size = 'sm' | 'md' | 'lg';

const SIZES: Record<Size, { w: number; h: number; text: string }> = {
  sm: { w: 132, h: 94, text: 'text-[12.5px]' },
  md: { w: 172, h: 122, text: 'text-[14px]' },
  lg: { w: 214, h: 152, text: 'text-[15.5px]' }
};

const PARTICLE_OFFSETS: [number, number, number][] = [
  [-52, -78, -22],
  [-20, -104, 12],
  [16, -96, 26],
  [48, -70, -14],
  [-66, -44, 8],
  [64, -40, -18],
  [-4, -118, 30]
];

export default function ToothButton({
  children,
  variant = 'solid',
  size = 'md',
  type = 'submit',
  name,
  value,
  disabled,
  className = '',
  title,
  href
}: {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  type?: 'submit' | 'button';
  name?: string;
  value?: string;
  disabled?: boolean;
  className?: string;
  title?: string;
  href?: string;
}) {
  const [bursts, setBursts] = useState<number[]>([]);
  const [popping, setPopping] = useState(false);
  const counter = useRef(0);

  const fire = () => {
    const id = ++counter.current;
    setBursts((b) => [...b, id]);
    setPopping(true);
    window.setTimeout(() => setPopping(false), 460);
    window.setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 1300);
  };

  const dims = SIZES[size];
  const fill = variant === 'solid' ? '#2E7BD6' : variant === 'success' ? '#1F7A55' : '#D6E9FF';
  const labelColor = variant === 'soft' ? 'text-actionDeep' : 'text-white';
  const shadow =
    variant === 'solid'
      ? 'drop-shadow-[0_14px_24px_rgba(46,123,214,0.30)]'
      : variant === 'success'
        ? 'drop-shadow-[0_14px_24px_rgba(31,122,85,0.24)]'
        : 'drop-shadow-[0_10px_18px_rgba(23,72,133,0.12)]';

  const inner = (
    <>
      <svg
        viewBox="0 0 100 120"
        preserveAspectRatio="none"
        className={`absolute inset-0 h-full w-full ${shadow}`}
        aria-hidden="true"
      >
        <path d={TOOTH_PATH} fill={fill} />
        <path
          d={TOOTH_PATH}
          fill="none"
          stroke={variant === 'soft' ? 'rgba(46,123,214,.28)' : 'rgba(255,255,255,.22)'}
          strokeWidth="1.6"
        />
      </svg>
      <span
        className={`relative z-10 flex h-full w-full items-center justify-center px-6 pb-[16%] text-center font-semibold leading-tight ${dims.text} ${labelColor}`}
      >
        {children}
      </span>
    </>
  );

  const shellClass = `group relative block outline-none transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-action/25 ${
    popping ? 'animate-pop' : ''
  } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`;

  return (
    <span className={`relative inline-block align-middle ${className}`}>
      {href ? (
        <Link href={href} title={title} onClick={fire} style={{ width: dims.w, height: dims.h }} className={shellClass}>
          {inner}
        </Link>
      ) : (
        <button
          type={type}
          name={name}
          value={value}
          disabled={disabled}
          title={title}
          onClick={fire}
          style={{ width: dims.w, height: dims.h }}
          className={shellClass}
        >
          {inner}
        </button>
      )}

      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
        {bursts.map((id) =>
          PARTICLE_OFFSETS.map(([dx, dy, rot], i) => (
            <span
              key={`${id}-${i}`}
              className="absolute animate-burst"
              style={
                {
                  '--dx': `${dx}px`,
                  '--dy': `${dy}px`,
                  '--rot': `${rot}deg`,
                  animationDelay: `${i * 28}ms`
                } as React.CSSProperties
              }
            >
              <svg viewBox="0 0 100 120" width="11" height="13" aria-hidden="true">
                <path d={TOOTH_PATH} fill={variant === 'solid' ? '#2E7BD6' : '#1F5FAE'} />
              </svg>
            </span>
          ))
        )}
      </span>
    </span>
  );
}
