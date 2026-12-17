import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { createSectionAction, toggleSectionAction } from '@/lib/actions/admin';
import { Banner, Badge, Card, CardTitle, PageHeader, StatusBadge } from '@/components/ui';
import ToothButton from '@/components/ToothButton';
import { sectionCode, sectionDescription, sectionName } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function SectionsPage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  await requireRole('ADMIN');
  const { t } = getI18n();

  const sections = await prisma.section.findMany({
    include: {
      _count: { select: { slots: true, cases: true, students: true } },
      slots: { where: { status: 'OPEN', startsAt: { gt: new Date() } } }
    },
    orderBy: { name: 'asc' }
  });

  return (
    <>
      <PageHeader
        eyebrow={t['as.eyebrow']}
        title={t['as.title']}
        subtitle={t['as.subtitle']}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardTitle title={t['as.cardTitle'].replace('{n}', String(sections.length))} hint={t['as.cardHint']} />
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>{t['as.thSection']}</th>
                  <th>{t['as.thCapacity']}</th>
                  <th>{t['as.thSlots']}</th>
                  <th>{t['as.thCases']}</th>
                  <th>{t['as.thStudents']}</th>
                  <th>{t['as.thState']}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {sections.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="chip">{sectionCode(s)}</span>
                        <div>
                          <p className="text-[13px] font-semibold text-ink">{sectionName(s)}</p>
                          <p className="max-w-[260px] truncate text-[11px] text-ink/40">{sectionDescription(s)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="font-semibold text-ink">{s.capacity}</td>
                    <td className="text-ink/60">{s.slots.length}</td>
                    <td className="text-ink/60">{s._count.cases}</td>
                    <td className="text-ink/60">{s._count.students}</td>
                    <td>
                      {s.isActive ? (
                        <Badge tone="success">{t['as.open']}</Badge>
                      ) : (
                        <Badge tone="danger">{t['as.closed']}</Badge>
                      )}
                    </td>
                    <td className="text-right">
                      <form action={toggleSectionAction}>
                        <input type="hidden" name="sectionId" value={s.id} />
                        <button type="submit" className="text-[11.5px] font-semibold text-action hover:text-actionDeep">
                          {s.isActive ? t['as.close'] : t['as.reopen']}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardTitle title={t['as.createTitle']} hint={t['as.createHint']} />
          <form action={createSectionAction} className="space-y-4">
            <div>
              <label className="label" htmlFor="name">{t['as.name']}</label>
              <input id="name" name="name" required className="input" placeholder={t['as.namePh']} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="code">{t['as.code']}</label>
                <input id="code" name="code" required maxLength={6} className="input uppercase" placeholder="PEDO" />
              </div>
              <div>
                <label className="label" htmlFor="capacity">{t['as.capacity']}</label>
                <input id="capacity" name="capacity" type="number" min={1} defaultValue={8} className="input" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="description">{t['as.description']}</label>
              <textarea
                id="description"
                name="description"
                className="textarea min-h-[88px]"
                placeholder={t['as.descriptionPh']}
              />
            </div>
            <div className="border-t border-line pt-4">
              <ToothButton size="sm">{t['as.create']}</ToothButton>
            </div>
          </form>

          <div className="mt-6 rounded-2xl bg-tint/70 px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['as.rules']}</p>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-ink/55">
              <li>{t['as.rule1']}</li>
              <li>{t['as.rule2']}</li>
              <li>{t['as.rule3']}</li>
            </ul>
          </div>
        </Card>
      </div>
    </>
  );
}
