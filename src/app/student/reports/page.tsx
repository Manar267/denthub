import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { saveReportAction } from '@/lib/actions/student';
import { Banner, Card, CardTitle, EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { fmtDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function ReportsPage({
  searchParams
}: {
  searchParams: { session?: string; ok?: string; error?: string };
}) {
  const user = await requireRole('STUDENT');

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
        eyebrow="Clinical reports"
        title="Reports and clinical notes"
        subtitle="Write a report for every completed session. Only you and the clinic administrator can read it."
        actions={<Link href="/student/sessions" className="pill-line">Log a session</Link>}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Completed sessions</p>
            <span className="text-[11px] text-ink/40">{pending.length} without a report</span>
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
                  Session {s.sessionNumber} · {s.procedure}
                </p>
                <StatusBadge status={s.report?.status ?? 'PLANNED'} />
              </div>
              <p className="mt-1 text-[11.5px] text-ink/45">
                {s.plan.case.title} · {s.completedAt ? fmtDate(s.completedAt) : ''}
              </p>
            </Link>
          ))}
          {sessions.length === 0 ? (
            <EmptyState title="No completed session" body="A report can be written only after a session is completed." />
          ) : null}
        </div>

        <div className="space-y-5">
          {selected ? (
            <Card>
              <CardTitle
                title={selected.report ? 'Edit report' : 'New clinical report'}
                hint={`${selected.plan.case.patient.fullName} · ${selected.plan.case.section.name} · session ${selected.sessionNumber}`}
                action={selected.report ? <StatusBadge status={selected.report.status} /> : null}
              />
              <form action={saveReportAction} className="space-y-4">
                <input type="hidden" name="sessionId" value={selected.id} />
                <div>
                  <label className="label" htmlFor="title">Report title</label>
                  <input
                    id="title"
                    name="title"
                    className="input"
                    defaultValue={selected.report?.title ?? `Session ${selected.sessionNumber} · ${selected.procedure}`}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="findings">Clinical findings</label>
                  <textarea
                    id="findings"
                    name="findings"
                    required
                    className="textarea"
                    defaultValue={selected.report?.findings ?? ''}
                    placeholder="What you observed: tooth, surfaces, periodontal state, radiographs."
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="diagnosis">Diagnosis</label>
                    <input id="diagnosis" name="diagnosis" className="input" defaultValue={selected.report?.diagnosis ?? ''} />
                  </div>
                  <div>
                    <label className="label" htmlFor="treatment">Treatment performed</label>
                    <input id="treatment" name="treatment" className="input" defaultValue={selected.report?.treatment ?? ''} />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="recommendations">Recommendations</label>
                  <textarea
                    id="recommendations"
                    name="recommendations"
                    className="textarea min-h-[80px]"
                    defaultValue={selected.report?.recommendations ?? ''}
                    placeholder="Follow-up interval, home care, next visit."
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
                  <button type="submit" name="intent" value="DRAFT" className="pill-line">
                    Save draft
                  </button>
                  <ToothButton size="sm" name="intent" value="SUBMIT">
                    Submit report
                  </ToothButton>
                  <p className="text-[11.5px] text-ink/45">Submitted reports are locked for the patient record.</p>
                </div>
              </form>
            </Card>
          ) : (
            <Card>
              <CardTitle title="Choose a session" hint="Pick a completed session on the left to write or edit its report." />
              <div className="rounded-2xl bg-tint/60 px-5 py-10 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-action shadow-softer">
                  <Icon name="clipboard" size={18} />
                </span>
                <p className="mt-3 text-[14px] font-semibold text-ink">No session selected</p>
                <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink/55">
                  A clinical report is attached to one completed session. You can save it as a draft and submit it
                  when the wording is final.
                </p>
              </div>
            </Card>
          )}

          <Card>
            <CardTitle title={`Submitted reports (${reports.filter((r) => r.report?.status === 'SUBMITTED').length})`} />
            <div className="space-y-3">
              {reports
                .filter((r) => r.report)
                .map((r) => (
                  <div key={r.id} className="rounded-2xl border border-line px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-ink">{r.report?.title}</p>
                      <StatusBadge status={r.report?.status ?? 'DRAFT'} />
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-ink/50">{r.report?.findings}</p>
                    <p className="mt-1 text-[10.5px] uppercase tracking-[0.08em] text-ink/35">
                      {r.plan.case.title} · {r.report?.submittedAt ? `submitted ${fmtDate(r.report.submittedAt)}` : 'draft'}
                    </p>
                  </div>
                ))}
              {reports.length === 0 ? <p className="text-[13px] text-ink/50">No report written yet.</p> : null}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
