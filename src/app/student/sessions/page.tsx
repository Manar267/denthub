import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { createPlanAction, logSessionAction } from '@/lib/actions/student';
import { Badge, Banner, Card, CardTitle, EmptyState, PageHeader, ProgressBar, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { fmtDate, fmtDateTime } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function SessionsPage({
  searchParams
}: {
  searchParams: { case?: string; ok?: string; error?: string };
}) {
  const user = await requireRole('STUDENT');

  const assignments = await prisma.caseAssignment.findMany({
    where: { studentId: user.id, status: { in: ['ACTIVE', 'PENDING'] } },
    include: {
      case: {
        include: {
          section: true,
          patient: true,
          plan: { include: { sessions: { orderBy: { sessionNumber: 'asc' } } } }
        }
      }
    },
    orderBy: { assignedAt: 'desc' }
  });

  const selected = searchParams.case ? assignments.find((a) => a.caseId === searchParams.case) : null;
  const plan = selected?.case.plan ?? null;
  const completed = plan?.sessions.filter((s) => s.status === 'COMPLETED').length ?? 0;
  const remaining = plan ? Math.max(0, plan.expectedSessions - completed) : 0;

  return (
    <>
      <PageHeader
        eyebrow="Treatment progress"
        title="Log a treatment session"
        subtitle="Record what was done in the chair. Completing a session updates the patient's timeline and their remaining count."
        actions={<Link href="/student/assignments" className="pill-line">My assignments</Link>}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Choose a case</p>
          {assignments.map((a) => {
            const isActive = a.caseId === searchParams.case;
            const sessions = a.case.plan?.sessions ?? [];
            const doneCount = sessions.filter((s) => s.status === 'COMPLETED').length;
            return (
              <Link
                key={a.id}
                href={`/student/sessions?case=${a.caseId}`}
                className={`block rounded-xl2 border p-4 transition ${
                  isActive ? 'border-action bg-tint shadow-softer' : 'border-line bg-white hover:border-action/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13.5px] font-bold text-ink">{a.case.title}</p>
                  <span className="chip">{a.case.section.code}</span>
                </div>
                <p className="mt-1 text-[11.5px] text-ink/50">
                  {a.case.patient.fullName} ·{' '}
                  {a.case.plan ? `${doneCount}/${a.case.plan.expectedSessions} sessions` : 'no plan yet'}
                </p>
              </Link>
            );
          })}
          {assignments.length === 0 ? (
            <EmptyState
              title="No active case"
              body="Select a case before logging a session."
              action={<Link href="/student/cases" className="pill-soft">Browse cases</Link>}
            />
          ) : null}
        </div>

        <div className="space-y-5">
          {!selected ? (
            <Card>
              <CardTitle title="Select a case to continue" hint="Pick one of your active cases on the left." />
              <div className="rounded-2xl bg-tint/60 px-5 py-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-action shadow-softer">
                  <Icon name="plus" size={18} />
                </span>
                <p className="mt-3 text-[14px] font-semibold text-ink">Nothing selected yet</p>
                <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink/55">
                  A session can only be logged against a case assigned to you, and only while the plan still has
                  sessions remaining.
                </p>
              </div>
            </Card>
          ) : !plan ? (
            <Card>
              <CardTitle
                title="Create the treatment plan"
                hint={`${selected.case.title} · ${selected.case.patient.fullName}`}
              />
              <form action={createPlanAction} className="space-y-4">
                <input type="hidden" name="caseId" value={selected.caseId} />
                <div>
                  <label className="label" htmlFor="summary">Plan summary</label>
                  <textarea
                    id="summary"
                    name="summary"
                    className="textarea"
                    required
                    defaultValue={selected.case.description.slice(0, 140)}
                    placeholder="What the treatment will involve, visit by visit."
                  />
                </div>
                <div className="sm:w-52">
                  <label className="label" htmlFor="expectedSessions">Expected sessions</label>
                  <input
                    id="expectedSessions"
                    name="expectedSessions"
                    type="number"
                    min={1}
                    max={20}
                    defaultValue={4}
                    className="input"
                  />
                </div>
                <div className="flex items-center gap-4 border-t border-line pt-4">
                  <ToothButton size="sm">Create plan</ToothButton>
                  <p className="text-[11.5px] text-ink/45">The patient is notified as soon as the plan is saved.</p>
                </div>
              </form>
            </Card>
          ) : (
            <>
              <Card>
                <CardTitle
                  title="Session details"
                  hint={`${selected.case.title} · session ${completed + 1} of ${plan.expectedSessions}`}
                  action={<StatusBadge status={plan.status} />}
                />
                <div className="mb-5 flex items-center gap-3">
                  <ProgressBar value={completed} total={plan.expectedSessions} className="flex-1" />
                  <span className="text-[12px] font-semibold text-ink/55">{remaining} remaining</span>
                </div>

                <form action={logSessionAction} className="space-y-4">
                  <input type="hidden" name="planId" value={plan.id} />
                  <div>
                    <label className="label" htmlFor="procedure">Procedure performed</label>
                    <input
                      id="procedure"
                      name="procedure"
                      required
                      className="input"
                      placeholder="e.g. Scaling and root planing, lower left quadrant"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="durationMin">Duration (minutes)</label>
                      <input id="durationMin" name="durationMin" type="number" min={10} max={180} defaultValue={45} className="input" />
                    </div>
                    <div>
                      <label className="label" htmlFor="clinicalNotes">Clinical notes (private)</label>
                      <input id="clinicalNotes" name="clinicalNotes" className="input" placeholder="Findings, anaesthesia, materials" />
                    </div>
                  </div>
                  <div>
                    <label className="label" htmlFor="clinicalNotesFull">Session notes for the clinic</label>
                    <textarea
                      id="clinicalNotesFull"
                      name="clinicalNotes"
                      className="textarea"
                      placeholder="Pocket depths, materials used, tolerance, next step."
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
                    <ToothButton size="md" disabled={remaining === 0}>
                      Complete session
                    </ToothButton>
                    <p className="text-[11.5px] text-ink/45">
                      Clinical notes are never shown to the patient (LF-15.2).
                    </p>
                  </div>
                </form>
              </Card>

              <Card>
                <CardTitle title="Session history" hint="Recorded sessions for this plan." />
                <div className="table-wrap">
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Procedure</th>
                        <th>Date</th>
                        <th>Minutes</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plan.sessions.map((s) => (
                        <tr key={s.id}>
                          <td className="font-bold text-ink">{s.sessionNumber}</td>
                          <td className="max-w-[280px] truncate">{s.procedure}</td>
                          <td className="text-ink/60">{s.completedAt ? fmtDate(s.completedAt) : fmtDate(s.scheduledFor)}</td>
                          <td className="text-ink/60">{s.durationMin}</td>
                          <td>
                            <StatusBadge status={s.status} />
                          </td>
                        </tr>
                      ))}
                      {plan.sessions.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center text-ink/45">
                            No session recorded yet.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </>
  );
}
