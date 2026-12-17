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
  const ar = getLocale() === 'ar';
  if (mins < 1) return ar ? 'دلوقتي' : 'just now';
  if (mins < 60) return ar ? `من ${mins} دقيقة` : `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return ar ? `من ${hours} ساعة` : `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return ar ? `من ${days} يوم` : `${days}d ago`;
  return fmtDate(d);
}

/** Academic year label in the active locale. */
export function academicYear(year: string | null | undefined): string {
  if (!year) return '';
  if (getLocale() !== 'ar') return year;
  const map: Record<string, string> = {
    'Year 3': 'سنة تالتة',
    'Year 4': 'سنة رابعة',
    'Year 5': 'سنة خامسة',
    Intern: 'امتياز'
  };
  return map[year] ?? year;
}

/** Notification copy written in the database, in the active locale. */
export function notificationTitle(n: { title: string; titleAr?: string | null }): string {
  return getLocale() === 'ar' && n.titleAr ? n.titleAr : n.title;
}

export function notificationBody(n: { body: string; bodyAr?: string | null }): string {
  return getLocale() === 'ar' && n.bodyAr ? n.bodyAr : n.body;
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

export function fmtMonthShort(d: Date | string): string {
  return new Intl.DateTimeFormat(intlLocale(), { timeZone: TZ, month: 'short' }).format(new Date(d));
}

export function fmtDayNum(d: Date | string): string {
  return new Intl.DateTimeFormat(intlLocale(), { timeZone: TZ, day: '2-digit' }).format(new Date(d));
}

/** Free-text profile fields stored in both languages. */
export function localText(
  en: string | null | undefined,
  ar: string | null | undefined,
  fallback = '—'
): string {
  if (getLocale() === 'ar' && ar) return ar;
  return en ?? fallback;
}

/** Clinical report title and findings, in the active locale. */
export function reportTitle(r: { title: string; titleAr?: string | null }): string {
  if (getLocale() === 'ar' && r.titleAr) return r.titleAr;
  return r.title;
}

export function reportFindings(r: { findings: string; findingsAr?: string | null }): string {
  if (getLocale() === 'ar' && r.findingsAr) return r.findingsAr;
  return r.findings;
}

/** Case symptoms as the patient reported them, in the active locale. */
export function caseSymptoms(
  c: { symptoms?: string | null; symptomsAr?: string | null },
  fallback = '—'
): string {
  if (getLocale() === 'ar' && c.symptomsAr) return c.symptomsAr;
  return c.symptoms ?? fallback;
}

/** Appointment reason and slot room, in the active locale. */
export function appointmentReason(a: { reason?: string | null; reasonAr?: string | null }, fallback = ''): string {
  if (getLocale() === 'ar' && a.reasonAr) return a.reasonAr;
  return a.reason ?? fallback;
}

export function slotRoom(s: { room?: string | null; roomAr?: string | null }, fallback = '—'): string {
  if (getLocale() === 'ar' && s.roomAr) return s.roomAr;
  return s.room ?? fallback;
}
