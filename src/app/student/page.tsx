import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { Badge, Card, CardTitle, EmptyState, InlineLink, PageHeader, ProgressBar, Stat, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import { caseTitle, fmtDate, sectionCode } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function StudentDashboard() {
  const user = await requireRole('STUDENT');
  const profile = user.studentProfile;

  const [assignments, openCases, reports, nextAppointment] = await Promise.all([
    prisma.caseAssignment.findMany({
      where: { studentId: user.id },
      include: { case: { include: { section: true, patient: true, plan: { include: { sessions: true } } } } },
      orderBy: { assignedAt: 'desc' }
    }),
    prisma.patientCase.findMany({
      where: { status: 'OPEN', sectionId: profile?.sectionId ?? undefined },
      include: { section: true, patient: true },
      orderBy: [{ createdAt: 'asc' }],
      take: 3
    }),
    prisma.clinicalReport.findMany({
      where: { studentId: user.id },
      include: { session: { include: { plan: { include: { case: true } } } } },
      orderBy: { updatedAt: 'desc' },
      take: 3
    }),
    prisma.appointment.findFirst({
      where: { studentId: user.id, status: 'BOOKED', slot: { startsAt: { gt: new Date() } } },
      include: { slot: { include: { section: true } }, patient: true },
      orderBy: { slot: { startsAt: 'asc' } }
    })
  ]);

  const active = assignments.filter((a) => a.status === 'ACTIVE');
  const completedAssignments = assignments.filter((a) => a.status === 'COMPLETED');
  const avg = profile && profile.ratingCount > 0 ? profile.ratingSum / profile.ratingCount : 0;
  const trialDays = profile?.trialEndsAt
    ? Math.max(0, Math.ceil((profile.trialEndsAt.getTime() - Date.now()) / 86400000))
    : 0;
  const subscriptionOk = profile?.subscriptionStatus === 'ACTIVE' || trialDays > 0;

  return (
    <>
      <PageHeader
        eyebrow={`${profile?.universityId ?? ''} · ${profile?.academicYear ?? ''}`}
        title={`Welcome, ${user.fullName.split(' ')[0]}`}
        subtitle="Your cases, upcoming clinic visits and reports for this rotation."
        actions={
          <Link href="/student/cases" className="pill-primary">
            <Icon name="folder" size={15} /> Browse cases
          </Link>
        }
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Active cases" value={active.length} icon="folder" hint="maximum four at a time" />
        <Stat label="Sessions done" value={profile?.completedSessions ?? 0} icon="check" tone="success" hint="supervised" />
        <Stat
          label="Average rating"
          value={avg > 0 ? avg.toFixed(1) : '—'}
          icon="star"
          hint={`${profile?.ratingCount ?? 0} patient reviews`}
        />
        <Stat
          label={profile?.subscriptionStatus === 'ACTIVE' ? 'Subscription' : 'Free trial'}
          value={profile?.subscriptionStatus === 'ACTIVE' ? 'Active' : `${trialDays}d`}
          icon="card"
          tone="tint"
          hint={profile?.subscriptionStatus === 'ACTIVE' ? 'paid plan' : 'days remaining'}
        />
      </div>

      {!subscriptionOk ? (
        <div className="mb-5 rounded-xl2 bg-[#FBE3E6] px-5 py-4 text-[13px] font-semibold text-[#9B3A46]">
          Your trial has expired. Case selection is blocked until you activate a subscription.
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardTitle
              title="My active cases"
              hint="Each case is a patient you are responsible for until the plan is completed."
              action={<InlineLink href="/student/assignments">All assignments</InlineLink>}
            />
            {active.length === 0 ? (
              <EmptyState
                title="No active case yet"
                body="Browse the cases waiting in your section and select one to start clinical work."
                action={<Link href="/student/cases" className="pill-soft">Browse cases</Link>}
              />
            ) : (
              <div className="space-y-3">
                {active.map((a) => {
                  const sessions = a.case.plan?.sessions ?? [];
                  const done = sessions.filter((s) => s.status === 'COMPLETED').length;
                  const expected = a.case.plan?.expectedSessions ?? 0;
                  return (
                    <Link
                      key={a.id}
                      href={`/student/cases/${a.caseId}`}
                      className="block rounded-xl2 border border-line bg-white p-4 transition hover:border-action/40 hover:shadow-softer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[14.5px] font-bold text-ink">{caseTitle(a.case)}</p>
                          <p className="mt-0.5 text-[12px] text-ink/50">
                            {a.case.patient.fullName} · {a.case.section.name}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <Badge tone={a.case.urgency === 'HIGH' ? 'danger' : a.case.urgency === 'MEDIUM' ? 'warn' : 'neutral'}>
                            {a.case.urgency.toLowerCase()}
                          </Badge>
                          <StatusBadge status={a.case.status} />
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <ProgressBar value={done} total={expected || 1} className="flex-1" />
                        <span className="text-[11.5px] font-semibold text-ink/55">
                          {expected ? `${done}/${expected} sessions` : 'no plan yet'}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <CardTitle
              title="Open cases in your section"
              hint="Cases waiting for a student, oldest first."
              action={<InlineLink href="/student/cases">See all</InlineLink>}
            />
            <div className="space-y-2.5">
              {openCases.map((c) => (
                <Link
                  key={c.id}
                  href={`/student/cases/${c.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3 transition hover:bg-tint/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-ink">{caseTitle(c)}</p>
                    <p className="text-[11.5px] text-ink/45">
                      {sectionCode(c.section)} · opened {fmtDate(c.createdAt)} · {c.imageCount} images
                    </p>
                  </div>
                  <Badge tone={c.urgency === 'HIGH' ? 'danger' : c.urgency === 'MEDIUM' ? 'warn' : 'neutral'}>
                    {c.urgency.toLowerCase()}
                  </Badge>
                </Link>
              ))}
              {openCases.length === 0 ? (
                <p className="rounded-2xl bg-tint/50 px-4 py-6 text-center text-[13px] text-ink/50">
                  No open cases in your section right now.
                </p>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <div className="rounded-xl2 bg-tint p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">Next clinic visit</p>
            {nextAppointment ? (
              <>
                <p className="mt-2 text-[20px] font-bold leading-tight text-ink">{fmtDate(nextAppointment.slot.startsAt)}</p>
                <p className="text-[13px] font-semibold text-ink/60">
                  {nextAppointment.slot.section.code} · {nextAppointment.slot.room}
                </p>
                <p className="mt-3 text-[12.5px] text-ink/55">{nextAppointment.patient.fullName}</p>
                <p className="text-[11.5px] text-ink/40">{nextAppointment.reason}</p>
              </>
            ) : (
              <>
                <p className="mt-2 text-[14px] font-semibold text-ink">No appointment assigned</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink/55">
                  The clinic links a patient appointment to you when a case is assigned.
                </p>
              </>
            )}
          </div>

          <Card>
            <CardTitle title="Recent reports" action={<InlineLink href="/student/reports">Open</InlineLink>} />
            <div className="space-y-3">
              {reports.map((r) => (
                <div key={r.id} className="border-b border-line pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-semibold leading-snug text-ink">{r.title}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-ink/45">
                    {r.session.plan.case.title} · session {r.session.sessionNumber}
                  </p>
                </div>
              ))}
              {reports.length === 0 ? <p className="text-[13px] text-ink/50">No reports yet.</p> : null}
            </div>
          </Card>

          <Card>
            <CardTitle title="Clinical rotation" />
            <dl className="space-y-3 text-[12.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">Section</dt>
                <dd className="max-w-[60%] text-right font-semibold text-ink">{profile?.section?.name ?? '—'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">University ID</dt>
                <dd className="font-mono text-[12px] font-semibold text-ink">{profile?.universityId}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">Completed cases</dt>
                <dd className="font-semibold text-ink">{completedAssignments.length}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">Trial ends</dt>
                <dd className="font-semibold text-ink">{profile?.trialEndsAt ? fmtDate(profile.trialEndsAt) : '—'}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
