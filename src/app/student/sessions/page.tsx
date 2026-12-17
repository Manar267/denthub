import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { createPlanAction, logSessionAction } from '@/lib/actions/student';
import { Badge, Banner, Card, CardTitle, EmptyState, PageHeader, ProgressBar, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { caseTitle, fmtDate, sectionCode, sessionProcedure } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function SessionsPage({
  searchParams
}: {
  searchParams: { case?: string; ok?: string; error?: string };
}) {
  const user = await requireRole('STUDENT');
  const { t } = getI18n();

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
        eyebrow={t['ss.eyebrow']}
        title={t['ss.title']}
        subtitle={t['ss.subtitle']}
        actions={<Link href="/student/assignments" className="pill-line">{t['scd.myAssignments']}</Link>}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['ss.chooseCase']}</p>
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
                  <p className="text-[13.5px] font-bold text-ink">{caseTitle(a.case)}</p>
                  <span className="chip">{sectionCode(a.case.section)}</span>
                </div>
                <p className="mt-1 text-[11.5px] text-ink/50">
                  {a.case.patient.fullName} ·{' '}
                  {a.case.plan
                    ? t['ss.caseProgress']
                        .replace('{done}', String(doneCount))
                        .replace('{expected}', String(a.case.plan.expectedSessions))
                    : t['sa.noPlan']}
                </p>
              </Link>
            );
          })}
          {assignments.length === 0 ? (
            <EmptyState
              title={t['sa.emptyTitle']}
              body={t['ss.emptyBody']}
              action={<Link href="/student/cases" className="pill-soft">{t['sa.browse']}</Link>}
            />
          ) : null}
        </div>

        <div className="space-y-5">
          {!selected ? (
            <Card>
              <CardTitle title={t['ss.selectTitle']} hint={t['ss.selectHint']} />
              <div className="rounded-2xl bg-tint/60 px-5 py-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-action shadow-softer">
                  <Icon name="plus" size={18} />
                </span>
                <p className="mt-3 text-[14px] font-semibold text-ink">{t['ss.nothingTitle']}</p>
                <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink/55">{t['ss.nothingBody']}</p>
              </div>
            </Card>
          ) : !plan ? (
            <Card>
              <CardTitle
                title={t['ss.createPlanTitle']}
                hint={`${caseTitle(selected.case)} · ${selected.case.patient.fullName}`}
              />
              <form action={createPlanAction} className="space-y-4">
                <input type="hidden" name="caseId" value={selected.caseId} />
                <div>
                  <label className="label" htmlFor="summary">{t['ss.planSummary']}</label>
                  <textarea
                    id="summary"
                    name="summary"
                    className="textarea"
                    required
                    defaultValue={selected.case.description.slice(0, 140)}
                    placeholder={t['ss.planSummaryPh']}
                  />
                </div>
                <div className="sm:w-52">
                  <label className="label" htmlFor="expectedSessions">{t['ss.expected']}</label>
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
                  <ToothButton size="sm">{t['sa.createPlan']}</ToothButton>
                  <p className="text-[11.5px] text-ink/45">{t['ss.planNotify']}</p>
                </div>
              </form>
            </Card>
          ) : (
            <>
              <Card>
                <CardTitle
                  title={t['ss.detailsTitle']}
                  hint={`${caseTitle(selected.case)} · ${t['ss.sessionOf']
                    .replace('{n}', String(completed + 1))
                    .replace('{total}', String(plan.expectedSessions))}`}
                  action={<StatusBadge status={plan.status} />}
                />
                <div className="mb-5 flex items-center gap-3">
                  <ProgressBar value={completed} total={plan.expectedSessions} className="flex-1" />
                  <span className="text-[12px] font-semibold text-ink/55">
                    {t['ss.remaining'].replace('{n}', String(remaining))}
                  </span>
                </div>

                <form action={logSessionAction} className="space-y-4">
                  <input type="hidden" name="planId" value={plan.id} />
                  <div>
                    <label className="label" htmlFor="procedure">{t['ss.procedure']}</label>
                    <input
                      id="procedure"
                      name="procedure"
                      required
                      className="input"
                      placeholder={t['ss.procedurePh']}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="durationMin">{t['ss.duration']}</label>
                      <input id="durationMin" name="durationMin" type="number" min={10} max={180} defaultValue={45} className="input" />
                    </div>
                    <div>
                      <label className="label" htmlFor="clinicalNotes">{t['ss.notesPrivate']}</label>
                      <input id="clinicalNotes" name="clinicalNotes" className="input" placeholder={t['ss.notesPrivatePh']} />
                    </div>
                  </div>
                  <div>
                    <label className="label" htmlFor="clinicalNotesFull">{t['ss.notesClinic']}</label>
                    <textarea
                      id="clinicalNotesFull"
                      name="clinicalNotes"
                      className="textarea"
                      placeholder={t['ss.notesClinicPh']}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
                    <ToothButton size="md" disabled={remaining === 0}>
                      {t['ss.complete']}
                    </ToothButton>
                    <p className="text-[11.5px] text-ink/45">{t['ss.notesNote']}</p>
                  </div>
                </form>
              </Card>

              <Card>
                <CardTitle title={t['ss.history']} hint={t['ss.historyHint']} />
                <div className="table-wrap">
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>{t['ss.thNum']}</th>
                        <th>{t['ss.thProcedure']}</th>
                        <th>{t['ss.thDate']}</th>
                        <th>{t['ss.thMinutes']}</th>
                        <th>{t['ss.thStatus']}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plan.sessions.map((s) => (
                        <tr key={s.id}>
                          <td className="font-bold text-ink">{s.sessionNumber}</td>
                          <td className="max-w-[280px] truncate">{sessionProcedure(s)}</td>
                          <td className="text-ink/60" dir="ltr">
                            {s.completedAt ? fmtDate(s.completedAt) : fmtDate(s.scheduledFor)}
                          </td>
                          <td className="text-ink/60">{s.durationMin}</td>
                          <td>
                            <StatusBadge status={s.status} />
                          </td>
                        </tr>
                      ))}
                      {plan.sessions.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center text-ink/45">
                            {t['ss.noSessions']}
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
