import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { saveReportAction } from '@/lib/actions/student';
import { Banner, Card, CardTitle, EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { caseTitle, fmtDate, reportFindings, reportTitle, sectionName, sessionProcedure } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function ReportsPage({
  searchParams
}: {
  searchParams: { session?: string; ok?: string; error?: string };
}) {
  const user = await requireRole('STUDENT');
  const { t } = getI18n();

  const sessions = await prisma.treatmentSession.findMany({
    where: { studentId: user.id, status: 'COMPLETED' },
    include: {
      report: true,
      plan: { include: { case: { include: { patient: true, section: true } } } }
    },
    orderBy: { completedAt: 'desc' }
  });

  const selected = searchParams.session ? sessions.find((s) => s.id === searchParams.session) : null;
  const reports = sessions.filter((s) => s.report);
  const pending = sessions.filter((s) => !s.report);

  return (
    <>
      <PageHeader
        eyebrow={t['sr.eyebrow']}
        title={t['sr.title']}
        subtitle={t['sr.subtitle']}
        actions={<Link href="/student/sessions" className="pill-line">{t['scd.logSession']}</Link>}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['sr.completedSessions']}</p>
            <span className="text-[11px] text-ink/40">
              {t['sr.withoutReport'].replace('{n}', String(pending.length))}
            </span>
          </div>
          {sessions.map((s) => (
            <Link
              key={s.id}
              href={`/student/reports?session=${s.id}`}
              className={`block rounded-xl2 border p-4 transition ${
                selected?.id === s.id ? 'border-action bg-tint shadow-softer' : 'border-line bg-white hover:border-action/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] font-bold leading-snug text-ink">
                  {t['sd.session']} {s.sessionNumber} · {sessionProcedure(s)}
                </p>
                <StatusBadge status={s.report?.status ?? 'PLANNED'} />
              </div>
              <p className="mt-1 text-[11.5px] text-ink/45">
                {caseTitle(s.plan.case)} · <span dir="ltr">{s.completedAt ? fmtDate(s.completedAt) : ''}</span>
              </p>
            </Link>
          ))}
          {sessions.length === 0 ? (
            <EmptyState title={t['sr.noSessions']} body={t['sr.noSessionsBody']} />
          ) : null}
        </div>

        <div className="space-y-5">
          {selected ? (
            <Card>
              <CardTitle
                title={selected.report ? t['sr.editTitle'] : t['sr.newTitle']}
                hint={`${selected.plan.case.patient.fullName} · ${sectionName(selected.plan.case.section)} · ${t['sd.session']} ${selected.sessionNumber}`}
                action={selected.report ? <StatusBadge status={selected.report.status} /> : null}
              />
              <form action={saveReportAction} className="space-y-4">
                <input type="hidden" name="sessionId" value={selected.id} />
                <div>
                  <label className="label" htmlFor="title">{t['sr.reportTitle']}</label>
                  <input
                    id="title"
                    name="title"
                    className="input"
                    defaultValue={
                      selected.report ? reportTitle(selected.report) : `${t['sd.session']} ${selected.sessionNumber} · ${sessionProcedure(selected)}`
                    }
                  />
                </div>
                <div>
                  <label className="label" htmlFor="findings">{t['sr.findings']}</label>
                  <textarea
                    id="findings"
                    name="findings"
                    required
                    className="textarea"
                    defaultValue={selected.report ? reportFindings(selected.report) : ''}
                    placeholder={t['sr.findingsPh']}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="diagnosis">{t['sr.diagnosis']}</label>
                    <input id="diagnosis" name="diagnosis" className="input" defaultValue={selected.report?.diagnosis ?? ''} />
                  </div>
                  <div>
                    <label className="label" htmlFor="treatment">{t['sr.treatment']}</label>
                    <input id="treatment" name="treatment" className="input" defaultValue={selected.report?.treatment ?? ''} />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="recommendations">{t['sr.recommendations']}</label>
                  <textarea
                    id="recommendations"
                    name="recommendations"
                    className="textarea min-h-[80px]"
                    defaultValue={selected.report?.recommendations ?? ''}
                    placeholder={t['sr.recommendationsPh']}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
                  <button type="submit" name="intent" value="DRAFT" className="pill-line">
                    {t['sr.saveDraft']}
                  </button>
                  <ToothButton size="sm" name="intent" value="SUBMIT">
                    {t['sr.submit']}
                  </ToothButton>
                  <p className="text-[11.5px] text-ink/45">{t['sr.locked']}</p>
                </div>
              </form>
            </Card>
          ) : (
            <Card>
              <CardTitle title={t['sr.chooseSession']} hint={t['sr.chooseHint']} />
              <div className="rounded-2xl bg-tint/60 px-5 py-10 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-action shadow-softer">
                  <Icon name="clipboard" size={18} />
                </span>
                <p className="mt-3 text-[14px] font-semibold text-ink">{t['sr.noneTitle']}</p>
                <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink/55">{t['sr.noneBody']}</p>
              </div>
            </Card>
          )}

          <Card>
            <CardTitle
              title={t['sr.submittedCount'].replace(
                '{n}',
                String(reports.filter((r) => r.report?.status === 'SUBMITTED').length)
              )}
            />
            <div className="space-y-3">
              {reports
                .filter((r) => r.report)
                .map((r) => (
                  <div key={r.id} className="rounded-2xl border border-line px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-ink">
                        {r.report ? reportTitle(r.report) : ''}
                      </p>
                      <StatusBadge status={r.report?.status ?? 'DRAFT'} />
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-ink/50">
                      {r.report ? reportFindings(r.report) : ''}
                    </p>
                    <p className="mt-1 text-[10.5px] uppercase tracking-[0.08em] text-ink/35">
                      {caseTitle(r.plan.case)} ·{' '}
                      {r.report?.submittedAt ? (
                        <>
                          {t['sr.submittedOn']} <span dir="ltr">{fmtDate(r.report.submittedAt)}</span>
                        </>
                      ) : (
                        t['sr.draft']
                      )}
                    </p>
                  </div>
                ))}
              {reports.length === 0 ? <p className="text-[13px] text-ink/50">{t['sr.noneWritten']}</p> : null}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
