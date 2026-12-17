import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { cancelAppointmentAction } from '@/lib/actions/patient';
import { Banner, Card, CardTitle, EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import SuccessBurst from '@/components/SuccessBurst';
import Icon from '@/components/Icon';
import { appointmentReason, fmtDate, fmtDateTime, fmtDayNum, fmtMonthShort, fmtTime, sectionName, slotRoom } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function AppointmentsPage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const user = await requireRole('PATIENT');
  const { t } = getI18n();

  const appointments = await prisma.appointment.findMany({
    where: { patientId: user.id },
    include: { slot: { include: { section: true } }, student: true },
    orderBy: { slot: { startsAt: 'desc' } }
  });

  const now = new Date();
  const upcoming = appointments
    .filter((a) => a.status === 'BOOKED' && a.slot.startsAt >= now)
    .sort((a, b) => a.slot.startsAt.getTime() - b.slot.startsAt.getTime());
  const past = appointments.filter((a) => !(a.status === 'BOOKED' && a.slot.startsAt >= now));
  const cancelledCount = appointments.filter((a) => a.status === 'CANCELLED').length;

  return (
    <>
      <PageHeader
        eyebrow={t['nav.appointments']}
        title={t['appt.title']}
        subtitle={t['appt.subtitle']}
        actions={<Link href="/patient/book" className="pill-primary"><Icon name="plus" size={15} /> {t['appt.new']}</Link>}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.ok ? <SuccessBurst trigger={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl2 bg-tint px-5 py-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/45">{t['appt.upcoming']}</p>
          <p className="mt-1 text-[26px] font-bold leading-none text-ink">{upcoming.length}</p>
        </div>
        <div className="rounded-xl2 bg-successBg px-5 py-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-successInk/70">{t['appt.completed']}</p>
          <p className="mt-1 text-[26px] font-bold leading-none text-successInk">
            {appointments.filter((a) => a.status === 'COMPLETED').length}
          </p>
        </div>
        <div className="rounded-xl2 border border-line bg-white px-5 py-4 shadow-softer">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/45">{t['appt.used']}</p>
          <p className="mt-1 text-[26px] font-bold leading-none text-ink">
            {cancelledCount}
            <span className="text-[15px] font-semibold text-ink/35"> / 2</span>
          </p>
        </div>
      </div>

      <div className="space-y-5">
        <Card>
          <CardTitle title={t['appt.upcomingTitle']} hint={t['appt.upcomingHint']} />
          {upcoming.length === 0 ? (
            <EmptyState
              title={t['appt.empty.title']}
              body={t['appt.empty.body']}
              action={<Link href="/patient/book" className="pill-soft">{t['appt.empty.cta']}</Link>}
            />
          ) : (
            <div className="space-y-3">
              {upcoming.map((a) => {
                const canCancel = cancelledCount < 2 && !a.studentId;
                return (
                  <div key={a.id} className="rounded-xl2 border border-line bg-white p-5 shadow-softer">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex gap-4">
                        <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-tint">
                          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-actionDeep/60">
                            {fmtMonthShort(a.slot.startsAt)}
                          </span>
                          <span className="text-[20px] font-bold leading-none text-actionDeep">
                            {fmtDayNum(a.slot.startsAt)}
                          </span>
                        </div>
                        <div>
                          <p className="text-[15px] font-bold text-ink">{sectionName(a.slot.section)}</p>
                          <p className="mt-0.5 text-[12.5px] text-ink/55">
                            {fmtDate(a.slot.startsAt)} · {fmtTime(a.slot.startsAt)} · {a.slot.durationMin} {t['book.min']}
                          </p>
                          <p className="mt-0.5 text-[12px] text-ink/45">
                            {slotRoom(a.slot)} {a.reason ? `· ${appointmentReason(a)}` : ''}
                          </p>
                          {a.student ? (
                            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-chip px-2.5 py-1 text-[11px] font-semibold text-actionDeep">
                              <Icon name="user" size={11} /> {a.student.fullName}
                            </p>
                          ) : (
                            <p className="mt-2 text-[11.5px] text-ink/40">{t['appt.noStudent']}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <StatusBadge status={a.status} />
                        {canCancel ? (
                          <form action={cancelAppointmentAction}>
                            <input type="hidden" name="appointmentId" value={a.id} />
                            <button type="submit" className="pill-danger px-4 py-2 text-[12.5px]">
                              {t['appt.cancel']}
                            </button>
                          </form>
                        ) : (
                          <span className="max-w-[190px] text-right text-[11px] leading-snug text-ink/40">
                            {a.studentId
                              ? t['appt.lockedStudent']
                              : t['appt.lockedCount']}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <CardTitle title={t['appt.history']} hint={t['appt.historyHint']} />
          {past.length === 0 ? (
            <p className="text-[13px] text-ink/50">{t['appt.noHistory']}</p>
          ) : (
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>{t['appt.col.date']}</th>
                    <th>{t['appt.col.section']}</th>
                    <th>{t['appt.col.room']}</th>
                    <th>{t['appt.col.student']}</th>
                    <th>{t['appt.col.status']}</th>
                  </tr>
                </thead>
                <tbody>
                  {past.map((a) => (
                    <tr key={a.id}>
                      <td className="font-semibold text-ink">{fmtDateTime(a.slot.startsAt)}</td>
                      <td>{sectionName(a.slot.section)}</td>
                      <td className="text-ink/60">{slotRoom(a.slot)}</td>
                      <td className="text-ink/60">{a.student?.fullName ?? '—'}</td>
                      <td>
                        <StatusBadge status={a.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
