export const TOOTH_PATH =
  'M50 5.5c-11.6 0-18.4 5.6-26.6 5.6C13.6 11.1 5.5 19.4 5.5 33.2c0 12 6.1 19.9 9.2 32 2.9 11.3 4.9 29.4 8.9 42.9 2.1 7.1 9.4 7.6 11.4-.4 2.3-9.4 4.4-24.3 9.3-31.3 1.9-2.7 9.5-2.7 11.4 0 4.9 7 7 21.9 9.3 31.3 2 8 9.3 7.5 11.4.4 4-13.5 6-31.6 8.9-42.9 3.1-12.1 9.2-20 9.2-32 0-13.8-8.1-22.1-17.9-22.1-8.2 0-15-5.6-26.6-5.6Z';

export function ToothIcon({
  className = '',
  size = 24,
  fill = 'currentColor',
  stroke,
  strokeWidth = 0,
  style
}: {
  className?: string;
  size?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 100 120"
      width={size}
      height={size * 1.2}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path d={TOOTH_PATH} strokeLinejoin="round" />
    </svg>
  );
}
