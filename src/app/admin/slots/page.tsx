import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { cancelSlotAction, createSlotAction } from '@/lib/actions/admin';
import { Badge, Banner, Card, CardTitle, EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import ToothButton from '@/components/ToothButton';
import { dayKey, fmtDayLong, fmtTime, sectionCode, sectionName, slotRoom } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function SlotsPage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  await requireRole('ADMIN');
  const { t } = getI18n();

  const [sections, slots] = await Promise.all([
    prisma.section.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
    prisma.slot.findMany({
      where: { startsAt: { gt: new Date(Date.now() - 86400000) } },
      include: { section: true, appointments: { include: { patient: true } } },
      orderBy: { startsAt: 'asc' }
    })
  ]);

  const grouped = slots.reduce<Record<string, typeof slots>>((acc, s) => {
    const k = dayKey(s.startsAt);
    acc[k] = acc[k] ?? [];
    acc[k].push(s);
    return acc;
  }, {});

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  return (
    <>
      <PageHeader
        eyebrow={t['asl.eyebrow']}
        title={t['asl.title']}
        subtitle={t['asl.subtitle']}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          {Object.keys(grouped).length === 0 ? (
            <EmptyState title={t['asl.emptyTitle']} body={t['asl.emptyBody']} />
          ) : (
            Object.entries(grouped).map(([key, daySlots]) => (
              <Card key={key}>
                <CardTitle
                  title={fmtDayLong(daySlots[0].startsAt)}
                  hint={t['asl.dayHint']
                    .replace('{slots}', String(daySlots.length))
                    .replace('{booked}', String(daySlots.reduce((n, s) => n + s.booked, 0)))}
                />
                <div className="space-y-2.5">
                  {daySlots.map((s) => (
                    <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-[74px] text-[14px] font-bold text-ink">{fmtTime(s.startsAt)}</span>
                        <div>
                          <p className="text-[12.5px] font-semibold text-ink">{sectionName(s.section)}</p>
                          <p className="text-[11px] text-ink/45">
                            {slotRoom(s)} · {t['asl.min'].replace('{n}', String(s.durationMin))} ·{' '}
                            {t['asl.booked'].replace('{booked}', String(s.booked)).replace('{capacity}', String(s.capacity))}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {s.appointments[0] ? (
                          <Badge tone="info">{s.appointments[0].patient.fullName.split(' ')[0]}</Badge>
                        ) : null}
                        <StatusBadge status={s.status} />
                        {s.status !== 'CANCELLED' ? (
                          <form action={cancelSlotAction}>
                            <input type="hidden" name="slotId" value={s.id} />
                            <button type="submit" className="text-[11.5px] font-semibold text-[#9B3A46] hover:underline">
                              {t['asl.cancel']}
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ))
          )}
        </div>

        <div className="space-y-5">
          <Card>
            <CardTitle title={t['asl.publish']} hint={t['asl.publishHint']} />
            <form action={createSlotAction} className="space-y-4">
              <div>
                <label className="label" htmlFor="sectionId">{t['sc.section']}</label>
                <select id="sectionId" name="sectionId" required className="select">
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {sectionName(s)} ({sectionCode(s)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="date">{t['asl.date']}</label>
                  <input id="date" name="date" type="date" required defaultValue={tomorrow} className="input" />
                </div>
                <div>
                  <label className="label" htmlFor="time">{t['asl.time']}</label>
                  <input id="time" name="time" type="time" required defaultValue="10:00" className="input" />
                </div>
                <div>
                  <label className="label" htmlFor="durationMin">{t['asl.minutes']}</label>
                  <input id="durationMin" name="durationMin" type="number" min={15} defaultValue={45} className="input" />
                </div>
                <div>
                  <label className="label" htmlFor="capacity">{t['as.capacity']}</label>
                  <input id="capacity" name="capacity" type="number" min={1} defaultValue={1} className="input" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="room">{t['asl.room']}</label>
                <input id="room" name="room" className="input" placeholder={t['asl.roomPh']} />
              </div>
              <div className="border-t border-line pt-4">
                <ToothButton size="sm">{t['asl.publishBtn']}</ToothButton>
              </div>
            </form>
          </Card>

          <div className="rounded-xl2 bg-tint p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">{t['asl.rules']}</p>
            <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink/60">
              <li>{t['asl.rule1']}</li>
              <li>{t['asl.rule2']}</li>
              <li>{t['asl.rule3']}</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
