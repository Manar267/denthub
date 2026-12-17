import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { Avatar, Badge, Card, CardTitle, InlineLink, PageHeader, ProgressBar, Stat, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import { fmtDate, fmtDateTime, fmtMoney, timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  await requireRole('ADMIN');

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
        eyebrow={`${fmtDate(new Date())} · clinic operations`}
        title="Clinic overview"
        subtitle="Every section, case and payment in one operational view."
        actions={
          <>
            <Link href="/admin/payments" className="pill-line">Payment queue</Link>
            <Link href="/admin/cases" className="pill-primary">Review cases</Link>
          </>
        }
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Registered users" value={patients + students + 1} icon="users" hint={`${patients} patients · ${students} students`} />
        <Stat label="Upcoming appointments" value={upcomingAppointments} icon="calendar" tone="tint" hint="confirmed slots" />
        <Stat label="Cases in treatment" value={assignedCases} icon="folder" hint={`${openCases} still open`} />
        <Stat label="Pending payments" value={pendingPayments} icon="card" tone="success" hint={fmtMoney(heldAgg._sum.amount ?? 0) + ' held'} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardTitle title="Work queues" hint="What needs an administrator decision today." />
            <div className="grid gap-3 sm:grid-cols-3">
              <Link href="/admin/users" className="rounded-2xl border border-line p-4 transition hover:border-action/40 hover:bg-tint/30">
                <p className="text-[26px] font-bold leading-none text-ink">{pendingIdentities}</p>
                <p className="mt-2 text-[12px] font-semibold text-ink/70">Identities to verify</p>
                <p className="mt-0.5 text-[11px] text-ink/40">UC-04</p>
              </Link>
              <Link href="/admin/payments" className="rounded-2xl border border-line p-4 transition hover:border-action/40 hover:bg-tint/30">
                <p className="text-[26px] font-bold leading-none text-ink">{pendingPayments}</p>
                <p className="mt-2 text-[12px] font-semibold text-ink/70">Payments to check</p>
                <p className="mt-0.5 text-[11px] text-ink/40">HF-22</p>
              </Link>
              <Link href="/admin/cases" className="rounded-2xl border border-line p-4 transition hover:border-action/40 hover:bg-tint/30">
                <p className="text-[26px] font-bold leading-none text-ink">{openCases}</p>
                <p className="mt-2 text-[12px] font-semibold text-ink/70">Unassigned cases</p>
                <p className="mt-0.5 text-[11px] text-ink/40">HF-13</p>
              </Link>
            </div>

            <div className="mt-5 rounded-2xl bg-tint/60 px-4 py-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-semibold text-ink/70">Identity verification progress</p>
                <p className="text-[12px] font-bold text-ink">{verificationProgress}%</p>
              </div>
              <ProgressBar value={verificationProgress} total={100} className="mt-2" />
            </div>
          </Card>

          <Card>
            <CardTitle title="Recent account and case activity" action={<Badge tone="muted">audit log</Badge>} />
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Actor</th>
                    <th>Entity</th>
                    <th>When</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.map((a) => (
                    <tr key={a.id}>
                      <td className="font-semibold text-ink">{a.action.replaceAll('_', ' ').toLowerCase()}</td>
                      <td className="text-ink/60">{a.actor?.fullName ?? 'system'}</td>
                      <td className="text-ink/50">{a.entity}</td>
                      <td className="text-ink/45">{timeAgo(a.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardTitle title="Payments waiting for verification" action={<InlineLink href="/admin/payments">Open queue</InlineLink>} />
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
              {pendingPaymentRows.length === 0 ? <p className="text-[13px] text-ink/50">Queue is clear.</p> : null}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardTitle title="This month's top three" hint="Average rating, then completed sessions." />
            <div className="space-y-3">
              {top.map((s, i) => (
                <div key={s.id} className="flex items-center gap-3">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${i === 0 ? 'bg-action text-white' : 'bg-tint text-actionDeep'}`}>
                    {i + 1}
                  </span>
                  <Avatar name={s.user.fullName} size={30} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-ink">{s.user.fullName}</p>
                    <p className="text-[10.5px] text-ink/40">{s.section?.code}</p>
                  </div>
                  <span className="text-[12px] font-bold text-ink">{s.avg.toFixed(1)}</span>
                </div>
              ))}
              {top.length === 0 ? <p className="text-[13px] text-ink/50">No reviewed student yet.</p> : null}
            </div>
          </Card>

          <div className="rounded-xl2 bg-tint p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">Released funds</p>
            <p className="mt-2 text-[30px] font-bold leading-none tracking-[-0.03em] text-ink">
              {fmtMoney(released._sum.amount ?? 0)}
            </p>
            <p className="mt-1 text-[12px] text-ink/55">
              platform commission {fmtMoney(released._sum.commission ?? 0)}
            </p>
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink/45">
              Funds are released only after the treatment plan is completed.
            </p>
          </div>

          <Card>
            <CardTitle title="Sections at a glance" />
            <div className="space-y-2">
              {(await prisma.section.findMany({ include: { _count: { select: { slots: true, cases: true, students: true } } }, orderBy: { name: 'asc' } })).map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl bg-tint/50 px-3 py-2">
                  <span className="text-[12px] font-semibold text-ink">{s.code}</span>
                  <span className="text-[11px] text-ink/45">
                    {s._count.slots} slots · {s._count.cases} cases · {s._count.students} students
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
