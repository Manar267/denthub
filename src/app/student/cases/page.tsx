import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';
import { caseDescription, caseTitle, fmtDate, sectionCode } from '@/lib/format';

export const dynamic = 'force-dynamic';

const URGENCY_ORDER = ['HIGH', 'MEDIUM', 'LOW'];

export default async function CasesPage({
  searchParams
}: {
  searchParams: { section?: string; urgency?: string };
}) {
  const user = await requireRole('STUDENT');
  const profile = user.studentProfile;

  const sections = await prisma.section.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });
  const sectionFilter = searchParams.section && searchParams.section !== 'all' ? searchParams.section : undefined;
  const urgencyFilter = searchParams.urgency && searchParams.urgency !== 'all' ? searchParams.urgency : undefined;

  const cases = await prisma.patientCase.findMany({
    where: {
      status: 'OPEN',
      ...(sectionFilter ? { sectionId: sectionFilter } : {}),
      ...(urgencyFilter ? { urgency: urgencyFilter } : {})
    },
    include: { section: true, patient: { include: { patientProfile: true } } },
    orderBy: [{ createdAt: 'asc' }]
  });

  const sorted = [...cases].sort(
    (a, b) => URGENCY_ORDER.indexOf(a.urgency) - URGENCY_ORDER.indexOf(b.urgency)
  );

  const chip = (label: string, href: string, active: boolean) => (
    <Link
      key={href + label}
      href={href}
      className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
        active ? 'bg-action text-white shadow-softer' : 'bg-tint text-ink/60 hover:text-actionDeep'
      }`}
    >
      {label}
    </Link>
  );

  const base = (next: { section?: string; urgency?: string }) => {
    const params = new URLSearchParams();
    const s = next.section ?? sectionFilter ?? 'all';
    const u = next.urgency ?? urgencyFilter ?? 'all';
    params.set('section', s);
    params.set('urgency', u);
    return `/student/cases?${params.toString()}`;
  };

  return (
    <>
      <PageHeader
        eyebrow="Case browsing"
        title="Available patient cases"
        subtitle="Cases are listed only while they are open. Selecting one creates the assignment immediately and locks it for other students."
        actions={
          <span className="pill-line">
            <Icon name="filter" size={14} /> {sorted.length} cases
          </span>
        }
      />

      <div className="mb-5 space-y-3 rounded-xl2 border border-line bg-white p-4 shadow-softer">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Section</span>
          {chip('All sections', base({ section: 'all' }), !sectionFilter)}
          {sections.map((s) => chip(s.code, base({ section: s.id }), sectionFilter === s.id))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Urgency</span>
          {chip('Any', base({ urgency: 'all' }), !urgencyFilter)}
          {['HIGH', 'MEDIUM', 'LOW'].map((u) =>
            chip(u.toLowerCase(), base({ urgency: u }), urgencyFilter === u)
          )}
          {profile?.section ? (
            <span className="ml-auto text-[11.5px] text-ink/40">
              Your rotation: <span className="font-semibold text-ink/60">{profile.section.name}</span>
            </span>
          ) : null}
        </div>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          title="No cases match this filter"
          body="Every matching case is already assigned. Clear the filters or check back after the clinic opens new cases."
          action={<Link href="/student/cases?section=all&urgency=all" className="pill-soft">Clear filters</Link>}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sorted.map((c) => {
            const age = c.patient.patientProfile?.dateOfBirth
              ? Math.floor((Date.now() - c.patient.patientProfile.dateOfBirth.getTime()) / (365.25 * 86400000))
              : null;
            return (
              <article key={c.id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="chip">{sectionCode(c.section)}</span>
                    <Badge tone={c.urgency === 'HIGH' ? 'danger' : c.urgency === 'MEDIUM' ? 'warn' : 'neutral'}>
                      {c.urgency.toLowerCase()} urgency
                    </Badge>
                  </div>
                  <span className="text-[11px] text-ink/40">{fmtDate(c.createdAt)}</span>
                </div>

                <h3 className="mt-3 text-[16.5px] font-bold leading-snug text-ink">{caseTitle(c)}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-[13px] leading-relaxed text-ink/55">{caseDescription(c)}</p>

                <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 rounded-2xl bg-tint/60 px-4 py-3 text-[11.5px]">
                  <div>
                    <dt className="text-ink/40">Patient</dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {c.patient.fullName.split(' ')[0]} {c.patient.fullName.split(' ')[1]?.[0]}.
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink/40">Age</dt>
                    <dd className="mt-0.5 font-semibold text-ink">{age ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-ink/40">Images</dt>
                    <dd className="mt-0.5 font-semibold text-ink">{c.imageCount}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                  <span className="text-[11.5px] text-ink/45">{c.symptoms}</span>
                  <Link href={`/student/cases/${c.id}`} className="text-[12.5px] font-bold text-action">
                    Review case
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
