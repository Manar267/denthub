import Link from 'next/link';
import Icon from './Icon';
import { ToothIcon } from './ToothIcon';
import { getDict } from '@/lib/i18n';
import { getLocale } from '@/lib/locale';

export type Tone = 'info' | 'success' | 'warn' | 'danger' | 'muted' | 'neutral';

const TONE_CLASS: Record<Tone, string> = {
  info: 'bg-chip text-actionDeep',
  success: 'bg-successBg text-successInk',
  warn: 'bg-[#FFF2DC] text-[#8A5A12]',
  danger: 'bg-[#FBE3E6] text-[#9B3A46]',
  muted: 'bg-[#F1F6FC] text-ink/55',
  neutral: 'bg-tint text-ink/70'
};

const STATUS_TONE: Record<string, Tone> = {
  OPEN: 'info',
  ASSIGNED: 'info',
  IN_TREATMENT: 'info',
  BOOKED: 'info',
  ACTIVE: 'info',
  PLANNED: 'muted',
  TRIAL: 'info',
  PENDING: 'warn',
  FULL: 'warn',
  EXPIRED: 'warn',
  DRAFT: 'muted',
  SUBMITTED: 'success',
  COMPLETED: 'success',
  VERIFIED: 'success',
  RELEASED: 'success',
  CANCELLED: 'danger',
  REJECTED: 'danger',
  CLOSED: 'danger',
  HIGH: 'danger',
  MEDIUM: 'warn',
  LOW: 'neutral'
};

export const STATUS_LABEL: Record<string, string> = {
  OPEN: 'Open',
  ASSIGNED: 'Assigned',
  IN_TREATMENT: 'In treatment',
  COMPLETED: 'Completed',
  CLOSED: 'Closed',
  BOOKED: 'Booked',
  CANCELLED: 'Cancelled',
  PENDING: 'Pending',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected',
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  PLANNED: 'Planned',
  ACTIVE: 'Active',
  FULL: 'Full',
  RELEASED: 'Released',
  TRIAL: 'Free trial',
  EXPIRED: 'Expired',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low'
};

export function label(status: string) {
  const dict = getDict(getLocale());
  const key = `status.${status}` as keyof typeof dict;
  if (dict[key]) return dict[key];
  return STATUS_LABEL[status] ?? status.replaceAll('_', ' ').toLowerCase();
}

export function Badge({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${TONE_CLASS[tone]}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={STATUS_TONE[status] ?? 'neutral'}>{label(status)}</Badge>;
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`card p-6 ${className}`}>{children}</section>;
}

export function CardTitle({
  title,
  hint,
  action
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        <h2 className="text-[17px] font-bold tracking-tight text-ink">{title}</h2>
        {hint ? <p className="mt-1 text-[13px] leading-relaxed text-ink/55">{hint}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-2 flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-action">
            <ToothIcon size={12} />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-[30px] font-bold leading-tight tracking-[-0.03em] text-ink sm:text-[34px]">{title}</h1>
        {subtitle ? <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-ink/60">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function Stat({
  label: statLabel,
  value,
  hint,
  icon,
  tone = 'default'
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: string;
  tone?: 'default' | 'tint' | 'success';
}) {
  const bg = tone === 'tint' ? 'bg-tint' : tone === 'success' ? 'bg-successBg' : 'bg-white';
  return (
    <div className={`rounded-xl2 border border-line p-5 shadow-softer ${bg}`}>
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-ink/50">{statLabel}</p>
        {icon ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-action">
            <Icon name={icon} size={16} />
          </span>
        ) : null}
      </div>
      <p className="stat-value mt-3">{value}</p>
      {hint ? <p className="mt-2 text-[12.5px] leading-snug text-ink/55">{hint}</p> : null}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action
}: {
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl2 border border-dashed border-line bg-tint/40 px-6 py-12 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-action shadow-softer">
        <ToothIcon size={18} />
      </span>
      <p className="text-[15px] font-semibold text-ink">{title}</p>
      {body ? <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-ink/55">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ProgressBar({ value, total, className = '' }: { value: number; total: number; className?: string }) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-tint ${className}`}>
      <div
        className="h-full rounded-full bg-action transition-all"
        style={{ width: `${pct}%` }}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </div>
  );
}

export function Meta({ label: metaLabel, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/45">{metaLabel}</dt>
      <dd className="mt-1 text-[14px] font-medium text-ink">{value}</dd>
    </div>
  );
}

export function Banner({
  kind = 'success',
  title,
  body
}: {
  kind?: 'success' | 'error' | 'info';
  title: string;
  body?: string;
}) {
  const styles =
    kind === 'success'
      ? 'bg-successBg text-successInk'
      : kind === 'error'
        ? 'bg-[#FBE3E6] text-[#9B3A46]'
        : 'bg-tint text-actionDeep';
  return (
    <div className={`mb-6 flex items-start gap-3 rounded-xl2 px-5 py-4 ${styles}`} role="status">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/70">
        <Icon name={kind === 'error' ? 'bell' : 'check'} size={13} />
      </span>
      <div>
        <p className="text-[14px] font-semibold">{title}</p>
        {body ? <p className="mt-0.5 text-[13px] opacity-80">{body}</p> : null}
      </div>
    </div>
  );
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const parts = name.split(' ').filter(Boolean);
  const initials = `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase();
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-chip font-bold text-actionDeep"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  );
}

export function InlineLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="link-soft inline-flex items-center gap-1">
      {children}
      <Icon name="arrow" size={13} />
    </Link>
  );
}
