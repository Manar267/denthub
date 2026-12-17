import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { Banner, Card, CardTitle, EmptyState, PageHeader, ProgressBar, StatusBadge } from '@/components/ui';
import SuccessBurst from '@/components/SuccessBurst';
import Icon from '@/components/Icon';
import { caseTitle, fmtDate, sectionCode } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function AssignmentsPage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const user = await requireRole('STUDENT');
  const { t } = getI18n();

  const assignments = await prisma.caseAssignment.findMany({
    where: { studentId: user.id },
    include: {
      case: {
        include: {
          section: true,
          patient: true,
          plan: { include: { sessions: { orderBy: { sessionNumber: 'asc' } } } }
        }
      }
    },
    orderBy: [{ status: 'asc' }, { assignedAt: 'desc' }]
  });

  const active = assignments.filter((a) => a.status !== 'COMPLETED');
  const done = assignments.filter((a) => a.status === 'COMPLETED');

  const renderRow = (a: (typeof assignments)[number]) => {
    const sessions = a.case.plan?.sessions ?? [];
    const completed = sessions.filter((s) => s.status === 'COMPLETED').length;
    const expected = a.case.plan?.expectedSessions ?? 0;
    return (
      <div key={a.id} className="rounded-xl2 border border-line bg-white p-5 shadow-softer">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="chip">{sectionCode(a.case.section)}</span>
              <StatusBadge status={a.status} />
            </div>
            <h3 className="mt-2.5 text-[15.5px] font-bold text-ink">{caseTitle(a.case)}</h3>
            <p className="mt-0.5 text-[12px] text-ink/50">
              {a.case.patient.fullName} · {t['sa.assigned']} <span dir="ltr">{fmtDate(a.assignedAt)}</span>
              {a.completedAt ? <> · {t['sa.completedOn']} <span dir="ltr">{fmtDate(a.completedAt)}</span></> : null}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={`/student/cases/${a.caseId}`} className="pill-line px-4 py-2 text-[12px]">
              {t['sa.caseFile']}
            </Link>
            <Link href={`/student/sessions?case=${a.caseId}`} className="pill-primary px-4 py-2 text-[12px]">
              {a.case.plan ? t['sa.logSession'] : t['sa.createPlan']}
            </Link>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <ProgressBar value={completed} total={expected || 1} className="flex-1" />
          <span className="text-[12px] font-semibold text-ink/55">
            {expected ? t['sa.progress'].replace('{done}', String(completed)).replace('{expected}', String(expected)) : t['sa.noPlan']}
          </span>
        </div>

        {a.case.plan ? (
          <p className="mt-2 line-clamp-1 text-[12px] text-ink/45">{a.case.plan.summary}</p>
        ) : null}
      </div>
    );
  };

  return (
    <>
      <PageHeader
        eyebrow={t['sa.eyebrow']}
        title={t['sa.title']}
        subtitle={t['sa.subtitle']}
        actions={<Link href="/student/cases" className="pill-soft">{t['sa.browse']}</Link>}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.ok ? <SuccessBurst trigger={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle title={t['sa.activeTitle'].replace('{n}', String(active.length))} hint={t['sa.activeHint']} />
          {active.length === 0 ? (
            <EmptyState
              title={t['sa.emptyTitle']}
              body={t['sa.emptyBody']}
              action={<Link href="/student/cases" className="pill-soft">{t['sa.browse']}</Link>}
            />
          ) : (
            <div className="space-y-3">{active.map(renderRow)}</div>
          )}
        </Card>

        <div className="space-y-5">
          <Card>
            <CardTitle title={t['sa.doneTitle'].replace('{n}', String(done.length))} hint={t['sa.doneHint']} />
            {done.length === 0 ? (
              <p className="text-[13px] text-ink/50">{t['sa.noDone']}</p>
            ) : (
              <div className="space-y-3">
                {done.map((a) => (
                  <div key={a.id} className="rounded-2xl bg-successBg/60 px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-ink">{caseTitle(a.case)}</p>
                      <Icon name="check" size={14} className="text-successInk" />
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-ink/50">
                      {a.case.patient.fullName} · {t['sa.sessionsCount'].replace('{n}', String(a.case.plan?.expectedSessions ?? 0))}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="rounded-xl2 bg-tint p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">{t['sa.rules']}</p>
            <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink/60">
              <li>{t['sa.rule1']}</li>
              <li>{t['sa.rule2']}</li>
              <li>{t['sa.rule3']}</li>
              <li>{t['sa.rule4']}</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
