import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { bookAppointmentAction } from '@/lib/actions/patient';
import { Badge, Card, CardTitle, EmptyState, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';
import { ToothIcon } from '@/components/ToothIcon';
import ToothButton from '@/components/ToothButton';
import { dayKey, fmtDate, fmtDayLong, fmtTime, sectionCode, sectionDescription, sectionName, slotRoom } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

function Stepper({ step, labels }: { step: number; labels: string[] }) {
  return (
    <ol className="mb-6 flex flex-wrap items-center gap-3">
      {labels.map((label, i) => {
        const n = i + 1;
        const state = n === step ? 'current' : n < step ? 'done' : 'todo';
        return (
          <li key={label} className="flex items-center gap-3">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-bold ${
                state === 'current'
                  ? 'bg-action text-white'
                  : state === 'done'
                    ? 'bg-successBg text-successInk'
                    : 'bg-tint text-ink/40'
              }`}
            >
              {state === 'done' ? <Icon name="check" size={12} /> : n}
            </span>
            <span className={`text-[13px] font-semibold ${state === 'todo' ? 'text-ink/40' : 'text-ink'}`}>{label}</span>
            {i < labels.length - 1 ? <span className="hidden h-px w-10 bg-line sm:block" /> : null}
          </li>
        );
      })}
    </ol>
  );
}

export default async function BookPage({
  searchParams
}: {
  searchParams: { section?: string; slot?: string; error?: string; ok?: string };
}) {
  const user = await requireRole('PATIENT');
  const { t } = getI18n();
  const verified = user.patientProfile?.verificationStatus === 'VERIFIED';

  const sections = await prisma.section.findMany({
    where: { isActive: true },
    include: { slots: { where: { status: 'OPEN', startsAt: { gt: new Date() } } } },
    orderBy: { name: 'asc' }
  });

  const section = searchParams.section ? sections.find((s) => s.id === searchParams.section) : null;
  const slot = searchParams.slot
    ? await prisma.slot.findUnique({ where: { id: searchParams.slot }, include: { section: true } })
    : null;

  const step = slot ? 3 : section ? 2 : 1;

  const slots = section
    ? await prisma.slot.findMany({
        where: { sectionId: section.id, status: 'OPEN', startsAt: { gt: new Date() } },
        orderBy: { startsAt: 'asc' }
      })
    : [];

  const grouped = slots.reduce<Record<string, typeof slots>>((acc, s) => {
    const key = dayKey(s.startsAt);
    acc[key] = acc[key] ?? [];
    acc[key].push(s);
    return acc;
  }, {});

  return (
    <>
      <PageHeader
        eyebrow={t['book.eyebrow']}
        title={t['book.title']}
        subtitle={t['book.subtitle']}
        actions={
          <Link href="/patient/appointments" className="pill-line">
            {t['book.mine']}
          </Link>
        }
      />

      <Stepper step={step} labels={[t['book.step1'], t['book.step2'], t['book.step3']]} />

      {searchParams.error ? (
        <div className="mb-6 rounded-2xl bg-[#FBE3E6] px-4 py-3 text-[13px] font-semibold text-[#9B3A46]">
          {searchParams.error}
        </div>
      ) : null}
      {!verified ? (
        <div className="mb-6 rounded-2xl bg-[#FFF2DC] px-4 py-3 text-[13px] font-semibold text-[#8A5A12]">
          {t['book.unverified']}
        </div>
      ) : null}

      {step === 1 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {sections.map((s) => (
            <Link
              key={s.id}
              href={`/patient/book?section=${s.id}`}
              className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-pop"
            >
              <div className="flex items-start justify-between">
                <span className="chip">{sectionCode(s)}</span>
                <span className="text-action opacity-0 transition group-hover:opacity-100">
                  <Icon name="arrow" size={16} />
                </span>
              </div>
              <h3 className="mt-3 text-[17px] font-bold leading-snug text-ink">{sectionName(s)}</h3>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink/55">{sectionDescription(s)}</p>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                <span className="text-[12px] font-semibold text-ink/50">{t['book.openSlots'].replace('{count}', String(s.slots.length))}</span>
                <span className="text-[12px] font-bold text-action">{t['book.select']}</span>
              </div>
            </Link>
          ))}
          {sections.length === 0 ? (
            <div className="md:col-span-2">
              <EmptyState title={t['book.noSection.title']} body={t['book.noSection.body']} />
            </div>
          ) : null}
        </div>
      ) : null}

      {step === 2 && section ? (
        <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <Card>
            <CardTitle
              title={t['book.slotsTitle'].replace('{section}', sectionName(section))}
              hint={t['book.slotsHint']}
              action={<Link href="/patient/book" className="text-[12px] font-semibold text-action">{t['book.change']}</Link>}
            />
            {Object.keys(grouped).length === 0 ? (
              <EmptyState
                title={t['book.noSlots.title']}
                body={t['book.noSlots.body']}
                action={<Link href="/patient/book" className="pill-soft">{t['book.noSlots.cta']}</Link>}
              />
            ) : (
              <div className="space-y-6">
                {Object.entries(grouped).map(([key, daySlots]) => (
                  <div key={key}>
                    <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.1em] text-ink/45">
                      {fmtDayLong(daySlots[0].startsAt)}
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {daySlots.map((s) => (
                        <Link
                          key={s.id}
                          href={`/patient/book?section=${section.id}&slot=${s.id}`}
                          className="flex w-[212px] items-center justify-between gap-2 rounded-2xl border border-line bg-white px-4 py-3 transition hover:border-action/40 hover:bg-tint/40"
                        >
                          <div>
                            <p className="text-[14px] font-bold text-ink">{fmtTime(s.startsAt)}</p>
                            <p className="text-[11.5px] text-ink/45">
                              {s.durationMin} {t['book.min']} · {slotRoom(s)}
                            </p>
                          </div>
                          <span className="rounded-full bg-tint px-2.5 py-1 text-[10.5px] font-bold text-actionDeep">
                            {t['book.left'].replace('{count}', String(s.capacity - s.booked))}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="space-y-4">
            <div className="rounded-xl2 bg-tint p-6">
              <div className="flex items-center gap-2 text-action">
                <ToothIcon size={16} />
                <p className="text-[11.5px] font-bold uppercase tracking-[0.12em]">{sectionCode(section)}</p>
              </div>
              <h3 className="mt-3 text-[17px] font-bold leading-snug text-ink">{sectionName(section)}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-ink/60">{sectionDescription(section)}</p>
              <dl className="mt-5 space-y-2.5 text-[12.5px]">
                <div className="flex justify-between border-t border-white/70 pt-2.5">
                  <dt className="text-ink/50">{t['book.capacity']}</dt>
                  <dd className="font-semibold text-ink">{section.capacity} {t['book.patients']}</dd>
                </div>
                <div className="flex justify-between border-t border-white/70 pt-2.5">
                  <dt className="text-ink/50">{t['book.openCount']}</dt>
                  <dd className="font-semibold text-ink">{section.slots.length}</dd>
                </div>
              </dl>
            </div>
            <div className="rounded-xl2 border border-line bg-white p-5 shadow-softer">
              <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['book.before']}</p>
              <ul className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-ink/60">
                <li>{t['book.before.1']}</li>
                <li>{t['book.before.2']}</li>
                <li>{t['book.before.3']}</li>
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {step === 3 && slot ? (
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            <CardTitle title={t['book.confirm.title']} hint={t['book.confirm.hint']} />
            <div className="rounded-xl2 bg-tint p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">
                    {sectionCode(slot.section)} · {sectionName(slot.section)}
                  </p>
                  <p className="mt-2 text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink">
                    {fmtDayLong(slot.startsAt)}
                  </p>
                  <p className="mt-1 text-[15px] font-semibold text-ink/70">
                    {fmtTime(slot.startsAt)} · {slot.durationMin} {t['book.min']}
                  </p>
                </div>
                <Badge tone="success">{t['book.available']}</Badge>
              </div>
              <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/70 pt-4">
                <div>
                  <dt className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['patient.room']}</dt>
                  <dd className="mt-1 text-[13px] font-semibold text-ink">{slotRoom(slot)}</dd>
                </div>
                <div>
                  <dt className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['book.patient']}</dt>
                  <dd className="mt-1 text-[13px] font-semibold text-ink">{user.fullName}</dd>
                </div>
              </dl>
            </div>

            <form action={bookAppointmentAction} className="mt-5">
              <input type="hidden" name="slotId" value={slot.id} />
              <label className="label" htmlFor="reason">{t['book.reason']}</label>
              <textarea
                id="reason"
                name="reason"
                className="textarea"
                placeholder={t['book.reasonPlaceholder']}
                defaultValue=""
              />
              <div className="mt-5 flex flex-wrap items-center gap-5">
                <ToothButton size="md" disabled={!verified}>
                  {t['book.confirm.cta']}
                </ToothButton>
                <Link href={`/patient/book?section=${slot.sectionId}`} className="text-[13px] font-semibold text-ink/55 hover:text-action">
                  {t['book.pickAnother']}
                </Link>
              </div>
            </form>
          </Card>

          <div className="space-y-4">
            <div className="rounded-xl2 border border-line bg-white p-5 shadow-softer">
              <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['book.next']}</p>
              <ol className="mt-3 space-y-3">
                {[
                  t['book.next.1'],
                  t['book.next.2'],
                  t['book.next.3'],
                  t['book.next.4']
                ].map((t, i) => (
                  <li key={t} className="flex gap-2.5 text-[12.5px] leading-relaxed text-ink/60">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-tint text-[10px] font-bold text-actionDeep">
                      {i + 1}
                    </span>
                    {t}
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-xl2 bg-successBg px-5 py-4">
              <p className="text-[12px] font-bold text-successInk">{t['book.free.title']}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-successInk/80">
                {t['book.free.body']}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
