import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { Banner, Card, CardTitle, EmptyState, PageHeader, ProgressBar, StatusBadge } from '@/components/ui';
import SuccessBurst from '@/components/SuccessBurst';
import Icon from '@/components/Icon';
import { fmtDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AssignmentsPage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const user = await requireRole('STUDENT');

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
              <span className="chip">{a.case.section.code}</span>
              <StatusBadge status={a.status} />
            </div>
            <h3 className="mt-2.5 text-[15.5px] font-bold text-ink">{a.case.title}</h3>
            <p className="mt-0.5 text-[12px] text-ink/50">
              {a.case.patient.fullName} · assigned {fmtDate(a.assignedAt)}
              {a.completedAt ? ` · completed ${fmtDate(a.completedAt)}` : ''}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={`/student/cases/${a.caseId}`} className="pill-line px-4 py-2 text-[12px]">
              Case file
            </Link>
            <Link href={`/student/sessions?case=${a.caseId}`} className="pill-primary px-4 py-2 text-[12px]">
              {a.case.plan ? 'Log session' : 'Create plan'}
            </Link>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <ProgressBar value={completed} total={expected || 1} className="flex-1" />
          <span className="text-[12px] font-semibold text-ink/55">
            {expected ? `${completed} of ${expected} sessions` : 'No plan yet'}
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
        eyebrow="Case assignments"
        title="My assignments"
        subtitle="Cases you selected or that the administrator assigned to you. A case stays here until its plan is completed."
        actions={<Link href="/student/cases" className="pill-soft">Browse cases</Link>}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.ok ? <SuccessBurst trigger={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle title={`Active cases (${active.length})`} hint="Maximum four active cases at a time." />
          {active.length === 0 ? (
            <EmptyState
              title="No active case"
              body="Select a case from the browsing list to start clinical work."
              action={<Link href="/student/cases" className="pill-soft">Browse cases</Link>}
            />
          ) : (
            <div className="space-y-3">{active.map(renderRow)}</div>
          )}
        </Card>

        <div className="space-y-5">
          <Card>
            <CardTitle title={`Completed (${done.length})`} hint="Closed cases stay in your record for ranking." />
            {done.length === 0 ? (
              <p className="text-[13px] text-ink/50">No completed case yet.</p>
            ) : (
              <div className="space-y-3">
                {done.map((a) => (
                  <div key={a.id} className="rounded-2xl bg-successBg/60 px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-ink">{a.case.title}</p>
                      <Icon name="check" size={14} className="text-successInk" />
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-ink/50">
                      {a.case.patient.fullName} · {a.case.plan?.expectedSessions ?? 0} sessions
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="rounded-xl2 bg-tint p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">Assignment rules</p>
            <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink/60">
              <li>Selecting a case creates the assignment in the same transaction.</li>
              <li>A case can belong to only one student at a time.</li>
              <li>Four active cases is the cap for a clinical rotation.</li>
              <li>The administrator can assign a case directly when the queue is long.</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
