const TZ = 'Africa/Cairo';

export function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date(d));
}

export function fmtTime(d: Date | string | null | undefined): string {
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(new Date(d));
}

export function fmtDateTime(d: Date | string | null | undefined): string {
  if (!d) return '—';
  return `${fmtDate(d)} · ${fmtTime(d)}`;
}

export function fmtDayLong(d: Date | string | null | undefined): string {
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    weekday: 'long',
    day: '2-digit',
    month: 'long'
  }).format(new Date(d));
}

export function fmtMoney(n: number | null | undefined, currency = 'EGP'): string {
  if (n == null) return '—';
  return `${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(n)} ${currency}`;
}

export function timeAgo(d: Date | string): string {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return fmtDate(d);
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function dayKey(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** First name without an honorific, so "Dr. Hala Mostafa El-Kholy" shows as "Hala". */
export function firstName(name: string): string {
  const parts = name.trim().split(/\s+/);
  const withoutTitle = /^(dr|prof|professor|mr|mrs|ms)\.?$/i.test(parts[0] ?? '') ? parts.slice(1) : parts;
  return withoutTitle[0] ?? name;
}

/** Surname for compact top-bar labels, skipping honorifics. */
export function surname(name: string): string {
  const parts = name.trim().split(/\s+/);
  const withoutTitle = /^(dr|prof|professor|mr|mrs|ms)\.?$/i.test(parts[0] ?? '') ? parts.slice(1) : parts;
  return withoutTitle[withoutTitle.length - 1] ?? name;
}
