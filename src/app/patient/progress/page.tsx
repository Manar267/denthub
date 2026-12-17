import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { submitReviewAction } from '@/lib/actions/patient';
import { Banner, Badge, Card, CardTitle, EmptyState, PageHeader, ProgressBar, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import { caseDescription, caseTitle, fmtDate, sectionCode, sectionName, sessionProcedure } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function ProgressPage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const user = await requireRole('PATIENT');
  const { t } = getI18n();

  const cases = await prisma.patientCase.findMany({
    where: { patientId: user.id },
    include: {
      section: true,
      assignment: { include: { student: { include: { studentProfile: true } } } },
      plan: {
        include: {
          sessions: { include: { review: true, report: true }, orderBy: { sessionNumber: 'asc' } }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <>
      <PageHeader
        eyebrow="Treatment progress"
        title="Your treatment timeline"
        subtitle="Every session your student records appears here. Clinical notes stay private to the clinic; you see what was done and when."
        actions={<Link href="/patient/appointments" className="pill-line">My appointments</Link>}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      {cases.length === 0 ? (
        <EmptyState
          title="No case has been opened for you yet"
          body="Book an appointment and the clinic opens a case once a section reviews your concern."
          action={<Link href="/patient/book" className="pill-soft">Book an appointment</Link>}
        />
      ) : (
        <div className="space-y-6">
          {cases.map((c) => {
            const sessions = c.plan?.sessions ?? [];
            const completed = sessions.filter((s) => s.status === 'COMPLETED').length;
            const student = c.assignment?.student;
            const sp = student?.studentProfile;
            const reviewable = sessions.filter((s) => s.status === 'COMPLETED' && !s.review);

            return (
              <Card key={c.id} className="overflow-hidden">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="chip">{sectionCode(c.section)}</span>
                      <StatusBadge status={c.status} />
                      {c.urgency === 'HIGH' ? <Badge tone="danger">High urgency</Badge> : null}
                    </div>
                    <h2 className="mt-3 text-[20px] font-bold leading-snug tracking-[-0.02em] text-ink">{caseTitle(c)}</h2>
                    <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink/55">{caseDescription(c)}</p>
                    <p className="mt-2 text-[11.5px] text-ink/40">Opened {fmtDate(c.createdAt)} · {sectionName(c.section)}</p>
                  </div>

                  {student ? (
                    <div className="rounded-2xl bg-tint px-4 py-3">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">Assigned student</p>
                      <p className="mt-1 text-[13.5px] font-bold text-ink">{student.fullName}</p>
                      <p className="text-[11.5px] text-ink/50">
                        {sp?.academicYear ?? 'Year 4'} ·{' '}
                        {sp && sp.ratingCount > 0 ? `${(sp.ratingSum / sp.ratingCount).toFixed(1)} ★` : 'no reviews yet'}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-[#FFF2DC] px-4 py-3">
                      <p className="text-[12px] font-semibold text-[#8A5A12]">Waiting for a dental student</p>
                      <p className="mt-0.5 text-[11.5px] text-[#8A5A12]/70">Your case is visible in {sectionCode(c.section)}</p>
                    </div>
                  )}
                </div>

                {c.plan ? (
                  <div className="pt-5">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Treatment plan</p>
                        <p className="mt-1 max-w-xl text-[13.5px] leading-relaxed text-ink/70">{c.plan.summary}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[26px] font-bold leading-none tracking-[-0.03em] text-ink">
                          {completed}
                          <span className="text-[15px] font-semibold text-ink/35"> / {c.plan.expectedSessions}</span>
                        </p>
                        <p className="text-[11px] text-ink/45">sessions completed</p>
                      </div>
                    </div>
                    <ProgressBar value={completed} total={c.plan.expectedSessions} className="mt-3" />

                    <ol className="mt-6 space-y-0">
                      {sessions.map((s, idx) => {
                        const done = s.status === 'COMPLETED';
                        const last = idx === sessions.length - 1;
                        return (
                          <li key={s.id} className="relative flex gap-4 pb-5">
                            {!last ? (
                              <span className="absolute left-[15px] top-8 h-full w-px bg-line" aria-hidden="true" />
                            ) : null}
                            <span
                              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                                done ? 'bg-successBg text-successInk' : 'bg-tint text-actionDeep'
                              }`}
                            >
                              {done ? <Icon name="check" size={13} /> : s.sessionNumber}
                            </span>
                            <div className="min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 py-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-[13.5px] font-semibold text-ink">
                                  {t['session.label'].replace('{n}', String(s.sessionNumber))} · {sessionProcedure(s)}
                                </p>
                                <StatusBadge status={s.status} />
                              </div>
                              <p className="mt-1 text-[11.5px] text-ink/45">
                                {done
                                  ? `Completed ${fmtDate(s.completedAt)} · ${s.durationMin} minutes`
                                  : `Planned for ${fmtDate(s.scheduledFor)} · ${s.durationMin} minutes`}
                              </p>
                              {done ? (
                                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink/40">
                                  <Icon name="clipboard" size={11} />
                                  {s.report ? 'Clinical report submitted to the clinic' : 'Report being written by your student'}
                                  <span className="text-ink/25">· notes are private</span>
                                </p>
                              ) : null}

                              {done && !s.review ? (
                                <form action={submitReviewAction} className="mt-3 rounded-2xl bg-tint/60 px-4 py-3">
                                  <input type="hidden" name="sessionId" value={s.id} />
                                  <p className="text-[12px] font-semibold text-ink">Rate this session</p>
                                  <div className="mt-2 flex flex-wrap items-center gap-3">
                                    <div className="flex gap-1.5">
                                      {[5, 4, 3, 2, 1].map((r) => (
                                        <label
                                          key={r}
                                          className="flex cursor-pointer items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-semibold text-ink/60 shadow-softer has-[:checked]:bg-action has-[:checked]:text-white"
                                        >
                                          <input type="radio" name="rating" value={r} required className="sr-only" />
                                          {r} ★
                                        </label>
                                      ))}
                                    </div>
                                    <input
                                      name="comment"
                                      className="min-w-[200px] flex-1 rounded-xl border border-line bg-white px-3 py-1.5 text-[12px] outline-none focus:border-action"
                                      placeholder="Optional comment about the visit"
                                    />
                                    <button type="submit" className="rounded-full bg-action px-4 py-1.5 text-[11.5px] font-bold text-white">
                                      Submit review
                                    </button>
                                  </div>
                                </form>
                              ) : null}

                              {s.review ? (
                                <div className="mt-2 rounded-xl bg-successBg px-3 py-2 text-[11.5px] font-semibold text-successInk">
                                  You rated this session {s.review.rating}/5
                                  {s.review.comment ? ` · “${s.review.comment}”` : ''}
                                </div>
                              ) : null}
                            </div>
                          </li>
                        );
                      })}
                      {sessions.length === 0 ? (
                        <li className="text-[13px] text-ink/50">No sessions have been planned yet.</li>
                      ) : null}
                    </ol>

                    {reviewable.length > 0 ? (
                      <p className="rounded-xl bg-tint px-4 py-3 text-[12px] leading-relaxed text-ink/55">
                        You have {reviewable.length} completed session{reviewable.length > 1 ? 's' : ''} you can still
                        review. A review is allowed once per session, after the session is completed.
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <div className="pt-5">
                    <EmptyState
                      title="No treatment plan yet"
                      body="Your student builds the plan before the first session. It will appear here with every planned visit."
                    />
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
