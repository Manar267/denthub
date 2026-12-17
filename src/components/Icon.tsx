const PATHS: Record<string, string> = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2',
  plus: 'M12 5v14M5 12h14',
  user: 'M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  bell: 'M18 16V11a6 6 0 1 0-12 0v5l-2 3h16zM10 22h4',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  clipboard: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M9 12h6M9 16h4',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  card: 'M3 6h18v12H3zM3 10h18M7 15h3',
  megaphone: 'M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1ZM14 7a5 5 0 0 1 0 10',
  layers: 'M12 3 3 8l9 5 9-5zM3 13l9 5 9-5',
  tooth: 'M50 5.5c-11.6 0-18.4 5.6-26.6 5.6C13.6 11.1 5.5 19.4 5.5 33.2c0 12 6.1 19.9 9.2 32 2.9 11.3 4.9 29.4 8.9 42.9 2.1 7.1 9.4 7.6 11.4-.4 2.3-9.4 4.4-24.3 9.3-31.3 1.9-2.7 9.5-2.7 11.4 0 4.9 7 7 21.9 9.3 31.3 2 8 9.3 7.5 11.4.4 4-13.5 6-31.6 8.9-42.9 3.1-12.1 9.2-20 9.2-32 0-13.8-8.1-22.1-17.9-22.1-8.2 0-15-5.6-26.6-5.6Z',
  logout: 'M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10',
  check: 'M4 12.5 9 17.5 20 6.5',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',
  filter: 'M3 5h18l-7 8v6l-4 2v-8z',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18',
  dots: 'M6 12h.01M12 12h.01M18 12h.01'
};

export default function Icon({
  name,
  size = 18,
  className = ''
}: {
  name: keyof typeof PATHS | string;
  size?: number;
  className?: string;
}) {
  const d = PATHS[name] ?? PATHS.spark;
  const isTooth = name === 'tooth';
  return (
    <svg
      width={size}
      height={size}
      viewBox={isTooth ? '0 0 100 120' : '0 0 24 24'}
      fill="none"
      stroke={isTooth ? 'none' : 'currentColor'}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {isTooth ? <path d={d} fill="currentColor" /> : <path d={d} />}
    </svg>
  );
}
