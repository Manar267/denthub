import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { Avatar, Badge, Card, CardTitle, InlineLink, PageHeader, ProgressBar, Stat, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import { fmtDate, fmtDateTime, fmtMoney, sectionCode, sectionName, timeAgo } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

const ACTION_KEYS: Record<string, string> = {
  ASSIGN_CASE: 'ad.act.assignCase',
  BOOK_APPOINTMENT: 'ad.act.book',
  BROADCAST_NOTIFICATION: 'ad.act.broadcast',
  CANCEL_APPOINTMENT: 'ad.act.cancelAppt',
  CANCEL_SLOT: 'ad.act.cancelSlot',
  CLOSE_CASE: 'ad.act.closeCase',
  COMPLETE_SESSION: 'ad.act.completeSession',
  CREATE_SECTION: 'ad.act.createSection',
  CREATE_SLOT: 'ad.act.createSlot',
  CREATE_TREATMENT_PLAN: 'ad.act.createPlan',
  REGISTER_ACCOUNT: 'ad.act.register',
  RELEASE_PAYMENT: 'ad.act.releasePayment',
  SELECT_CASE: 'ad.act.selectCase',
  UPDATE_MEDICAL_PROFILE: 'ad.act.updateProfile',
  VERIFY_PAYMENT: 'ad.act.verifyPayment'
};

const ENTITY_LABELS: Record<string, string> = {
  TreatmentSession: 'ad.entity.session',
  PatientCase: 'ad.entity.case',
  Appointment: 'ad.entity.appointment',
  Payment: 'ad.entity.payment',
  Section: 'ad.entity.section',
  Slot: 'ad.entity.slot',
  User: 'ad.entity.user',
  StudentProfile: 'ad.entity.student',
  PatientProfile: 'ad.entity.patient'
};

function entityLabel(entity: string | null, t: Record<string, string>): string {
  if (!entity) return "—";
  const key = ENTITY_LABELS[entity];
  return key && t[key] ? t[key] : entity;
}

function actionLabel(action: string, t: Record<string, string>): string {
  const key = ACTION_KEYS[action];
  if (key && t[key]) return t[key];
  return action.replaceAll('_', ' ').toLowerCase();
}


export default async function AdminDashboard() {
  await requireRole('ADMIN');
  const { t } = getI18n();

  const [
    patients,
    students,
    pendingIdentities,
    openCases,
    assignedCases,
    upcomingAppointments,
    pendingPayments,
    released,
    heldAgg,
    audit,
    leaderboard,
    pendingPaymentRows
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'PATIENT' } }),
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.patientProfile.count({ where: { verificationStatus: 'PENDING' } }),
    prisma.patientCase.count({ where: { status: 'OPEN' } }),
    prisma.patientCase.count({ where: { status: { in: ['ASSIGNED', 'IN_TREATMENT'] } } }),
    prisma.appointment.count({ where: { status: 'BOOKED', slot: { startsAt: { gt: new Date() } } } }),
    prisma.payment.count({ where: { status: 'PENDING' } }),
    prisma.payment.aggregate({ where: { status: 'RELEASED' }, _sum: { amount: true, commission: true } }),
    prisma.payment.aggregate({ where: { status: { in: ['PENDING', 'VERIFIED'] } }, _sum: { amount: true } }),
    prisma.auditLog.findMany({
      where: { action: { notIn: ['LOGIN', 'LOGOUT'] } },
      include: { actor: true },
      orderBy: { createdAt: 'desc' },
      take: 8
    }),
    prisma.studentProfile.findMany({ include: { user: true, section: true }, where: { ratingCount: { gt: 0 } } }),
    prisma.payment.findMany({ where: { status: 'PENDING' }, include: { patient: true }, orderBy: { createdAt: 'asc' }, take: 3 })
  ]);

  const top = leaderboard
    .map((s) => ({ ...s, avg: s.ratingSum / s.ratingCount }))
    .sort((a, b) => b.avg - a.avg || b.completedSessions - a.completedSessions)
    .slice(0, 3);

  const verificationProgress = patients ? Math.round(((patients - pendingIdentities) / patients) * 100) : 0;

  return (
    <>
      <PageHeader
        eyebrow={`${t['ad.eyebrow']} · ${fmtDate(new Date())}`}
        title={t['ad.title']}
        subtitle={t['ad.subtitle']}
        actions={
          <>
            <Link href="/admin/payments" className="pill-line">{t['ad.paymentQueue']}</Link>
            <Link href="/admin/cases" className="pill-primary">{t['ad.reviewCases']}</Link>
          </>
        }
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label={t['ad.regUsers']}
          value={patients + students + 1}
          icon="users"
          hint={t['ad.usersHint'].replace('{patients}', String(patients)).replace('{students}', String(students))}
        />
        <Stat
          label={t['ad.upcoming']}
          value={upcomingAppointments}
          icon="calendar"
          tone="tint"
          hint={t['ad.confirmedSlots']}
        />
        <Stat
          label={t['ad.inTreatment']}
          value={assignedCases}
          icon="folder"
          hint={t['ad.stillOpen'].replace('{n}', String(openCases))}
        />
        <Stat
          label={t['ad.pendingPayments']}
          value={pendingPayments}
          icon="card"
          tone="success"
          hint={t['ad.held'].replace('{amount}', fmtMoney(heldAgg._sum.amount ?? 0))}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardTitle title={t['ad.queues']} hint={t['ad.queuesHint']} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Link href="/admin/users" className="rounded-2xl border border-line p-4 transition hover:border-action/40 hover:bg-tint/30">
                <p className="text-[26px] font-bold leading-none text-ink">{pendingIdentities}</p>
                <p className="mt-2 text-[12px] font-semibold text-ink/70">{t['ad.identitiesToVerify']}</p>
                <p className="mt-0.5 text-[11px] text-ink/40">UC-04</p>
              </Link>
              <Link href="/admin/payments" className="rounded-2xl border border-line p-4 transition hover:border-action/40 hover:bg-tint/30">
                <p className="text-[26px] font-bold leading-none text-ink">{pendingPayments}</p>
                <p className="mt-2 text-[12px] font-semibold text-ink/70">{t['ad.paymentsToCheck']}</p>
                <p className="mt-0.5 text-[11px] text-ink/40">HF-22</p>
              </Link>
              <Link href="/admin/cases" className="rounded-2xl border border-line p-4 transition hover:border-action/40 hover:bg-tint/30">
                <p className="text-[26px] font-bold leading-none text-ink">{openCases}</p>
                <p className="mt-2 text-[12px] font-semibold text-ink/70">{t['ad.unassigned']}</p>
                <p className="mt-0.5 text-[11px] text-ink/40">HF-13</p>
              </Link>
            </div>

            <div className="mt-5 rounded-2xl bg-tint/60 px-4 py-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-semibold text-ink/70">{t['ad.verifProgress']}</p>
                <p className="text-[12px] font-bold text-ink">{verificationProgress}%</p>
              </div>
              <ProgressBar value={verificationProgress} total={100} className="mt-2" />
            </div>
          </Card>

          <Card>
            <CardTitle title={t['ad.activity']} action={<Badge tone="muted">{t['ad.auditLog']}</Badge>} />
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>{t['ad.action']}</th>
                    <th>{t['ad.actor']}</th>
                    <th>{t['ad.entity']}</th>
                    <th>{t['ad.when']}</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.map((a) => (
                    <tr key={a.id}>
                      <td className="font-semibold text-ink">{actionLabel(a.action, t)}</td>
                      <td className="text-ink/60">{a.actor?.fullName ?? t['ad.system']}</td>
                      <td className="text-ink/50">{entityLabel(a.entity, t)}</td>
                      <td className="text-ink/45">{timeAgo(a.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardTitle
              title={t['ad.paymentsWaiting']}
              action={<InlineLink href="/admin/payments">{t['ad.openQueue']}</InlineLink>}
            />
            <div className="space-y-2.5">
              {pendingPaymentRows.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-2xl border border-line px-4 py-3">
                  <div>
                    <p className="text-[13px] font-semibold text-ink">{p.patient.fullName}</p>
                    <p className="text-[11.5px] text-ink/45">{p.reference} · {p.method}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[13.5px] font-bold text-ink">{fmtMoney(p.amount)}</p>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))}
              {pendingPaymentRows.length === 0 ? (
                <p className="text-[13px] text-ink/50">{t['ad.queueClear']}</p>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardTitle title={t['ad.topThree']} hint={t['ad.topHint']} />
            <div className="space-y-3">
              {top.map((s, i) => (
                <div key={s.id} className="flex items-center gap-3">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${i === 0 ? 'bg-action text-white' : 'bg-tint text-actionDeep'}`}>
                    {i + 1}
                  </span>
                  <Avatar name={s.user.fullName} size={30} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-ink">{s.user.fullName}</p>
                    <p className="text-[10.5px] text-ink/40">{s.section ? sectionCode(s.section) : '—'}</p>
                  </div>
                  <span className="text-[12px] font-bold text-ink">{s.avg.toFixed(1)}</span>
                </div>
              ))}
              {top.length === 0 ? <p className="text-[13px] text-ink/50">{t['ad.noReviewed']}</p> : null}
            </div>
          </Card>

          <div className="rounded-xl2 bg-tint p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">{t['ad.releasedFunds']}</p>
            <p className="mt-2 text-[30px] font-bold leading-none tracking-[-0.03em] text-ink">
              {fmtMoney(released._sum.amount ?? 0)}
            </p>
            <p className="mt-1 text-[12px] text-ink/55">
              {t['ad.commission'].replace('{amount}', fmtMoney(released._sum.commission ?? 0))}
            </p>
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink/45">{t['ad.releasedNote']}</p>
          </div>

          <Card>
            <CardTitle title={t['ad.sectionsGlance']} />
            <div className="space-y-2">
              {(await prisma.section.findMany({ include: { _count: { select: { slots: true, cases: true, students: true } } }, orderBy: { name: 'asc' } })).map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl bg-tint/50 px-3 py-2">
                  <span className="text-[12px] font-semibold text-ink">{sectionName(s)}</span>
                  <span className="text-[11px] text-ink/45">
                    {t['ad.counts']
                      .replace('{slots}', String(s._count.slots))
                      .replace('{cases}', String(s._count.cases))
                      .replace('{students}', String(s._count.students))}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
