import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { Badge, Card, CardTitle, EmptyState, InlineLink, PageHeader, ProgressBar, Stat, StatusBadge, label } from '@/components/ui';
import Icon from '@/components/Icon';
import { academicYear, appointmentReason, caseTitle, firstName, fmtDate, reportTitle, sectionCode, sectionName, sessionProcedure, slotRoom } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function StudentDashboard() {
  const user = await requireRole('STUDENT');
  const { t } = getI18n();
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
        eyebrow={`${profile?.universityId ?? ''} · ${academicYear(profile?.academicYear)}`}
        title={t['sd.welcome'].replace('{name}', firstName(user.fullName))}
        subtitle={t['sd.subtitle']}
        actions={
          <Link href="/student/cases" className="pill-primary">
            <Icon name="folder" size={15} /> {t['sd.browse']}
          </Link>
        }
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t['sd.stat.active']} value={active.length} icon="folder" hint={t['sd.stat.activeHint']} />
        <Stat label={t['sd.stat.sessions']} value={profile?.completedSessions ?? 0} icon="check" tone="success" hint={t['sd.stat.sessionsHint']} />
        <Stat
          label={t['sd.stat.rating']}
          value={avg > 0 ? avg.toFixed(1) : '—'}
          icon="star"
          hint={t['sd.stat.reviews'].replace('{count}', String(profile?.ratingCount ?? 0))}
        />
        <Stat
          label={profile?.subscriptionStatus === 'ACTIVE' ? t['sd.stat.sub'] : t['sd.stat.trial']}
          value={profile?.subscriptionStatus === 'ACTIVE' ? 'Active' : `${trialDays}d`}
          icon="card"
          tone="tint"
          hint={profile?.subscriptionStatus === 'ACTIVE' ? t['sd.stat.paid'] : t['sd.stat.days']}
        />
      </div>

      {!subscriptionOk ? (
        <div className="mb-5 rounded-xl2 bg-[#FBE3E6] px-5 py-4 text-[13px] font-semibold text-[#9B3A46]">
          {t['sd.expired']}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardTitle
              title={t['sd.myCases']}
              hint={t['sd.myCasesHint']}
              action={<InlineLink href="/student/assignments">{t['sd.allAssignments']}</InlineLink>}
            />
            {active.length === 0 ? (
              <EmptyState
                title={t['sd.noCase.title']}
                body={t['sd.noCase.body']}
                action={<Link href="/student/cases" className="pill-soft">{t['sd.browse']}</Link>}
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
                            {a.case.patient.fullName} · {sectionName(a.case.section)}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <Badge tone={a.case.urgency === 'HIGH' ? 'danger' : a.case.urgency === 'MEDIUM' ? 'warn' : 'neutral'}>
                            {label(a.case.urgency)}
                          </Badge>
                          <StatusBadge status={a.case.status} />
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <ProgressBar value={done} total={expected || 1} className="flex-1" />
                        <span className="text-[11.5px] font-semibold text-ink/55">
                          {expected ? t['sd.sessionsCount'].replace('{done}', String(done)).replace('{expected}', String(expected)) : t['sd.noPlan']}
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
              title={t['sd.open.title']}
              hint={t['sd.open.hint']}
              action={<InlineLink href="/student/cases">{t['sd.open.all']}</InlineLink>}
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
                      {sectionCode(c.section)} · {t['sd.opened']} {fmtDate(c.createdAt)} · {c.imageCount} {t['sd.images']}
                    </p>
                  </div>
                  <Badge tone={c.urgency === 'HIGH' ? 'danger' : c.urgency === 'MEDIUM' ? 'warn' : 'neutral'}>
                    {label(c.urgency)}
                  </Badge>
                </Link>
              ))}
              {openCases.length === 0 ? (
                <p className="rounded-2xl bg-tint/50 px-4 py-6 text-center text-[13px] text-ink/50">
                  {t['sd.noOpen']}
                </p>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <div className="rounded-xl2 bg-tint p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">{t['sd.visit']}</p>
            {nextAppointment ? (
              <>
                <p className="mt-2 text-[20px] font-bold leading-tight text-ink">{fmtDate(nextAppointment.slot.startsAt)}</p>
                <p className="text-[13px] font-semibold text-ink/60">
                  {sectionCode(nextAppointment.slot.section)} · {slotRoom(nextAppointment.slot)}
                </p>
                <p className="mt-3 text-[12.5px] text-ink/55">{nextAppointment.patient.fullName}</p>
                <p className="text-[11.5px] text-ink/40">{appointmentReason(nextAppointment)}</p>
              </>
            ) : (
              <>
                <p className="mt-2 text-[14px] font-semibold text-ink">{t['sd.noVisit']}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink/55">
                  {t['sd.noVisitBody']}
                </p>
              </>
            )}
          </div>

          <Card>
            <CardTitle title={t['sd.reports']} action={<InlineLink href="/student/reports">{t['sd.reportsOpen']}</InlineLink>} />
            <div className="space-y-3">
              {reports.map((r) => (
                <div key={r.id} className="border-b border-line pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-semibold leading-snug text-ink">{reportTitle(r)}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-ink/45">
                    {caseTitle(r.session.plan.case)} · {t['sd.session']} {r.session.sessionNumber} · {sessionProcedure(r.session)}
                  </p>
                </div>
              ))}
              {reports.length === 0 ? <p className="text-[13px] text-ink/50">{t['sd.noReports']}</p> : null}
            </div>
          </Card>

          <Card>
            <CardTitle title={t['sd.rotation']} />
            <dl className="space-y-3 text-[12.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['sd.section']}</dt>
                <dd className="max-w-[60%] text-right font-semibold text-ink">{profile?.section ? sectionName(profile.section) : '—'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['sd.uniId']}</dt>
                <dd className="font-mono text-[12px] font-semibold text-ink">{profile?.universityId}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['sd.doneCases']}</dt>
                <dd className="font-semibold text-ink">{completedAssignments.length}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['sd.trialEnds']}</dt>
                <dd className="font-semibold text-ink">{profile?.trialEndsAt ? fmtDate(profile.trialEndsAt) : '—'}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
