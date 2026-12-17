import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { Badge, Card, CardTitle, EmptyState, InlineLink, PageHeader, ProgressBar, Stat, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import { ToothIcon } from '@/components/ToothIcon';
import { academicYear, appointmentReason, caseTitle, firstName, fmtDate, fmtTime, notificationBody, notificationTitle, sectionCode, sectionName, sessionProcedure, slotRoom, timeAgo } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function PatientDashboard() {
  const user = await requireRole('PATIENT');
  const { t } = getI18n();
  const profile = user.patientProfile;

  const [nextAppointment, cases, notifications, appointmentCount, cancelledCount] = await Promise.all([
    prisma.appointment.findFirst({
      where: { patientId: user.id, status: 'BOOKED', slot: { startsAt: { gt: new Date() } } },
      include: { slot: { include: { section: true } } },
      orderBy: { slot: { startsAt: 'asc' } }
    }),
    prisma.patientCase.findMany({
      where: { patientId: user.id },
      include: {
        section: true,
        assignment: { include: { student: { include: { studentProfile: true } } } },
        plan: { include: { sessions: { orderBy: { sessionNumber: 'asc' } } } }
      },
      orderBy: { updatedAt: 'desc' }
    }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 4 }),
    prisma.appointment.count({ where: { patientId: user.id } }),
    prisma.appointment.count({ where: { patientId: user.id, status: 'CANCELLED' } })
  ]);

  const activeCase = cases.find((c) => c.plan) ?? cases[0];
  const plan = activeCase?.plan ?? null;
  const completed = plan?.sessions.filter((s) => s.status === 'COMPLETED').length ?? 0;
  const student = activeCase?.assignment?.student;
  const studentProfile = student?.studentProfile;
  const unread = notifications.filter((n) => !n.isRead).length;
  const verified = profile?.verificationStatus === 'VERIFIED';

  return (
    <>
      <PageHeader
        eyebrow={`${fmtDate(new Date())} · ${t['patient.city']}`}
        title={t['patient.greeting'].replace('{name}', firstName(user.fullName))}
        subtitle={t['patient.subtitle']}
        actions={
          <Link href="/patient/book" className="pill-primary">
            <Icon name="plus" size={15} /> {t['patient.book']}
          </Link>
        }
      />

      {!verified ? (
        <div className="mb-6 flex flex-col gap-3 rounded-xl2 bg-[#FFF2DC] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[14px] font-semibold text-[#8A5A12]">{t['patient.unverified.title']}</p>
            <p className="mt-0.5 text-[13px] text-[#8A5A12]/80">
              {t['patient.unverified.body']}
            </p>
          </div>
          <Link href="/patient/profile" className="pill bg-white text-[#8A5A12] shadow-softer">
            {t['patient.unverified.cta']}
          </Link>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <section className="relative overflow-hidden rounded-xl3 bg-tint p-6 shadow-soft">
            <div className="absolute -right-8 -top-10 opacity-[0.12]">
              <ToothIcon size={180} fill="#2E7BD6" />
            </div>
            <div className="relative">
              <div className="flex items-center justify-between">
                <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-actionDeep/70">{t['patient.next']}</p>
                {nextAppointment ? <Badge tone="success">{t['patient.confirmed']}</Badge> : null}
              </div>

              {nextAppointment ? (
                <>
                  <p className="mt-4 text-[30px] font-bold leading-tight tracking-[-0.03em] text-ink">
                    {fmtDate(nextAppointment.slot.startsAt)} · {fmtTime(nextAppointment.slot.startsAt)}
                  </p>
                  <p className="mt-1.5 text-[14px] font-semibold text-ink/70">{sectionName(nextAppointment.slot.section)}</p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white/85 px-4 py-3">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['patient.room']}</p>
                      <p className="mt-1 text-[13px] font-semibold text-ink">{slotRoom(nextAppointment.slot, t['patient.room'])}</p>
                    </div>
                    <div className="rounded-2xl bg-white/85 px-4 py-3">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['patient.duration']}</p>
                      <p className="mt-1 text-[13px] font-semibold text-ink">{nextAppointment.slot.durationMin} {t['patient.minutes']}</p>
                    </div>
                    <div className="rounded-2xl bg-white/85 px-4 py-3">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['patient.reason']}</p>
                      <p className="mt-1 line-clamp-2 text-[13px] font-semibold leading-snug text-ink">{appointmentReason(nextAppointment, t['patient.consultation'])}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <Link href="/patient/appointments" className="pill bg-white text-actionDeep shadow-softer">
                      {t['patient.manage']}
                    </Link>
                    <span className="text-[12px] text-ink/50">{t['patient.arrive']}</span>
                  </div>
                </>
              ) : (
                <div className="mt-4">
                  <p className="text-[20px] font-bold text-ink">{t['patient.none.title']}</p>
                  <p className="mt-1 max-w-md text-[13.5px] leading-relaxed text-ink/60">
                    {t['patient.none.body']}
                  </p>
                  <Link href="/patient/book" className="pill-primary mt-4">
                    {t['patient.none.cta']} <Icon name="arrow" size={14} />
                  </Link>
                </div>
              )}
            </div>
          </section>

          <Card>
            <CardTitle
              title={t['patient.progress.title']}
              hint={activeCase ? caseTitle(activeCase) : t['patient.progress.noCase']}
              action={activeCase ? <StatusBadge status={activeCase.status} /> : null}
            />
            {activeCase && plan ? (
              <>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[34px] font-bold leading-none tracking-[-0.03em] text-ink">
                      {completed}
                      <span className="text-[18px] font-semibold text-ink/35"> / {plan.expectedSessions}</span>
                    </p>
                    <p className="mt-1.5 text-[12.5px] text-ink/50">{t['patient.progress.completed']}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12.5px] font-semibold text-ink/55">{sectionName(activeCase.section)}</p>
                    <p className="text-[11.5px] text-ink/40">{t['patient.progress.started'].replace('{date}', fmtDate(plan.createdAt))}</p>
                  </div>
                </div>
                <ProgressBar value={completed} total={plan.expectedSessions} className="mt-4" />

                <div className="mt-5 space-y-2.5">
                  {plan.sessions.slice(0, 3).map((session) => (
                    <div key={session.id} className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                          session.status === 'COMPLETED' ? 'bg-successBg text-successInk' : 'bg-tint text-actionDeep'
                        }`}
                      >
                        {session.status === 'COMPLETED' ? <Icon name="check" size={13} /> : session.sessionNumber}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-ink">{sessionProcedure(session)}</p>
                        <p className="text-[11.5px] text-ink/45">
                          {t['session.label'].replace('{n}', String(session.sessionNumber))} ·{' '}
                          {session.completedAt
                            ? t['session.completedOn'].replace('{date}', fmtDate(session.completedAt))
                            : t['session.plannedOn'].replace('{date}', fmtDate(session.scheduledFor))}
                        </p>
                      </div>
                      <StatusBadge status={session.status} />
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <InlineLink href="/patient/progress">{t['patient.progress.open']}</InlineLink>
                </div>
              </>
            ) : (
              <EmptyState
                title={t['patient.progress.empty.title']}
                body={t['patient.progress.empty.body']}
                action={<Link href="/patient/progress" className="pill-soft">{t['patient.progress.empty.cta']}</Link>}
              />
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Stat label={t['patient.stat.appointments']} value={appointmentCount} icon="calendar" hint={t['patient.stat.booked']} />
            <Stat
              label={t['patient.stat.sessions']}
              value={plan?.sessions.filter((s) => s.status === 'COMPLETED').length ?? 0}
              icon="check"
              tone="success"
              hint={t['patient.stat.completed']}
            />
            <Stat label={t['patient.stat.cases']} value={cases.filter((c) => c.status !== 'CLOSED').length} icon="folder" tone="tint" />
            <Stat label={t['patient.stat.unread']} value={unread} icon="bell" hint={t['patient.stat.notifications']} />
          </div>

          <Card>
            <CardTitle title={t['patient.team.title']} />
            {student ? (
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-chip text-[15px] font-bold text-actionDeep">
                  {student.fullName
                    .split(' ')
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join('')}
                </span>
                <div className="min-w-0 flex-1">
                  <p dir="auto" className="truncate text-[14px] font-bold text-ink">{student.fullName}</p>
                  <p className="text-[12px] text-ink/50">
                    {t['patient.team.role']} · {academicYear(studentProfile?.academicYear) ?? ''} · {activeCase ? sectionCode(activeCase.section) : ''}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[12px] font-semibold text-ink/70">
                    <span className="text-[#E0A32B]">
                      <Icon name="star" size={12} />
                    </span>
                    {studentProfile && studentProfile.ratingCount > 0
                      ? t['patient.team.average'].replace('{value}', (studentProfile.ratingSum / studentProfile.ratingCount).toFixed(1))
                      : t['patient.team.noreviews']}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-[13px] leading-relaxed text-ink/55">
                {t['patient.team.none']}
              </p>
            )}
            <div className="mt-4 rounded-2xl bg-tint/70 px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['patient.cancel.title']}</p>
              <p className="mt-1 text-[13px] font-semibold text-ink">{t['patient.cancel.value'].replace('{used}', String(cancelledCount))}</p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-ink/50">
                {t['patient.cancel.body']}
              </p>
            </div>
          </Card>

          <Card>
            <CardTitle title={t['patient.updates.title']} action={<InlineLink href="/patient/notifications">{t['patient.updates.inbox']}</InlineLink>} />
            <div className="space-y-3">
              {notifications.map((n) => (
                <div key={n.id} className="flex gap-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.isRead ? 'bg-line' : 'bg-action'}`} />
                  <div className="min-w-0">
                    <p dir="auto" className="text-[13px] font-semibold leading-snug text-ink">{notificationTitle(n)}</p>
                    <p dir="auto" className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-ink/50">{notificationBody(n)}</p>
                    <p className="mt-1 text-[10.5px] font-medium uppercase tracking-[0.08em] text-ink/35">
                      {timeAgo(n.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
              {notifications.length === 0 ? <p className="text-[13px] text-ink/50">{t['patient.updates.empty']}</p> : null}
            </div>
          </Card>

          <div className="rounded-xl2 bg-ink px-5 py-5 text-white shadow-soft">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/50">{t['patient.reminder.title']}</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-white/85">
              {t['patient.reminder.body']}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
