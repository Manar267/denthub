import { getLocale } from './locale';

const TZ = 'Africa/Cairo';

/** Arabic uses Latin digits (the client asked for them) with Egyptian month names. */
function intlLocale(): string {
  return getLocale() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
}

export function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return '—';
  return new Intl.DateTimeFormat(intlLocale(), {
    timeZone: TZ,
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date(d));
}

export function fmtTime(d: Date | string | null | undefined): string {
  if (!d) return '—';
  return new Intl.DateTimeFormat(intlLocale(), {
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
  return new Intl.DateTimeFormat(intlLocale(), {
    timeZone: TZ,
    weekday: 'long',
    day: '2-digit',
    month: 'long'
  }).format(new Date(d));
}

export function fmtMoney(n: number | null | undefined, currency = 'EGP'): string {
  if (n == null) return '—';
  const label = getLocale() === 'ar' ? 'ج.م' : currency;
  return `${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(n)} ${label}`;
}

const SECTION_CODE_AR: Record<string, string> = {
  CONS: 'تحفظي',
  SURG: 'جراحة',
  ORTH: 'تقويم',
  PERIO: 'لثة'
};

/** Section short label: the Latin code in English, a short Arabic label in Arabic. */
export function sectionCode(section: { code: string }): string {
  return getLocale() === 'ar' ? SECTION_CODE_AR[section.code] ?? '' : section.code;
}

/** Section name in the active locale, falling back to the English one. */
export function sectionName(section: { name: string; nameAr?: string | null }): string {
  return getLocale() === 'ar' && section.nameAr ? section.nameAr : section.name;
}

export function sectionDescription(section: { description?: string | null; descriptionAr?: string | null }): string {
  return getLocale() === 'ar' && section.descriptionAr ? section.descriptionAr : section.description ?? '';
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

/** Clinical copy authored in the database, in the active locale. */
export function caseTitle(c: { title: string; titleAr?: string | null }): string {
  return getLocale() === 'ar' && c.titleAr ? c.titleAr : c.title;
}

export function caseDescription(c: { description: string; descriptionAr?: string | null }): string {
  return getLocale() === 'ar' && c.descriptionAr ? c.descriptionAr : c.description;
}

export function sessionProcedure(s: { procedure: string; procedureAr?: string | null }): string {
  return getLocale() === 'ar' && s.procedureAr ? s.procedureAr : s.procedure;
}
