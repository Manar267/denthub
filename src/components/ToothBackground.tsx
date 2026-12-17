import { ToothIcon } from './ToothIcon';

type Shape = {
  left: string;
  top: string;
  width: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: 'a' | 'b';
  rotate: number;
};

const SHAPES: Shape[] = [
  { left: '5%', top: '10%', width: 66, opacity: 0.18, duration: 27, delay: -2, drift: 'a', rotate: -12 },
  { left: '83%', top: '6%', width: 52, opacity: 0.14, duration: 32, delay: -6, drift: 'b', rotate: 14 },
  { left: '45%', top: '2%', width: 38, opacity: 0.1, duration: 23, delay: -9, drift: 'a', rotate: 6 },
  { left: '13%', top: '63%', width: 74, opacity: 0.16, duration: 35, delay: -3, drift: 'b', rotate: 8 },
  { left: '71%', top: '72%', width: 46, opacity: 0.12, duration: 29, delay: -7, drift: 'a', rotate: -9 },
  { left: '91%', top: '41%', width: 58, opacity: 0.2, duration: 25, delay: -12, drift: 'b', rotate: 18 },
  { left: '29%', top: '87%', width: 42, opacity: 0.13, duration: 31, delay: -5, drift: 'a', rotate: -5 },
  { left: '57%', top: '34%', width: 30, opacity: 0.1, duration: 21, delay: -4, drift: 'b', rotate: 11 },
  { left: '3%', top: '35%', width: 36, opacity: 0.12, duration: 28, delay: -8, drift: 'a', rotate: -16 },
  { left: '63%', top: '89%', width: 62, opacity: 0.11, duration: 34, delay: -1, drift: 'b', rotate: 4 },
  { left: '21%', top: '24%', width: 28, opacity: 0.1, duration: 24, delay: -10, drift: 'a', rotate: 20 }
];

export default function ToothBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {SHAPES.map((s, i) => (
        <div
          key={i}
          className={`absolute ${s.drift === 'a' ? 'tooth-drift-a' : 'tooth-drift-b'}`}
          style={{
            left: s.left,
            top: s.top,
            width: s.width,
            opacity: s.opacity,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
            transform: `rotate(${s.rotate}deg)`
          }}
        >
          <ToothIcon size={s.width} fill="#2E7BD6" />
        </div>
      ))}
    </div>
  );
}
