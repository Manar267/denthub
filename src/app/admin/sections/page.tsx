import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { createSectionAction, toggleSectionAction } from '@/lib/actions/admin';
import { Banner, Badge, Card, CardTitle, PageHeader, StatusBadge } from '@/components/ui';
import ToothButton from '@/components/ToothButton';

export const dynamic = 'force-dynamic';

export default async function SectionsPage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  await requireRole('ADMIN');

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
        eyebrow="Sections"
        title="University dental sections"
        subtitle="Each section owns its capacity, its slots and the cases routed to it. Closing a section stops new bookings without deleting history."
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardTitle title={`Sections (${sections.length})`} hint="Capacity is the number of patients the section accepts per rotation." />
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Section</th>
                  <th>Capacity</th>
                  <th>Open slots</th>
                  <th>Cases</th>
                  <th>Students</th>
                  <th>State</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {sections.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="chip">{s.code}</span>
                        <div>
                          <p className="text-[13px] font-semibold text-ink">{s.name}</p>
                          <p className="max-w-[260px] truncate text-[11px] text-ink/40">{s.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="font-semibold text-ink">{s.capacity}</td>
                    <td className="text-ink/60">{s.slots.length}</td>
                    <td className="text-ink/60">{s._count.cases}</td>
                    <td className="text-ink/60">{s._count.students}</td>
                    <td>{s.isActive ? <Badge tone="success">open</Badge> : <Badge tone="danger">closed</Badge>}</td>
                    <td className="text-right">
                      <form action={toggleSectionAction}>
                        <input type="hidden" name="sectionId" value={s.id} />
                        <button type="submit" className="text-[11.5px] font-semibold text-action hover:text-actionDeep">
                          {s.isActive ? 'Close' : 'Reopen'}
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
          <CardTitle title="Create a section" hint="Code is unique and appears on every case and slot." />
          <form action={createSectionAction} className="space-y-4">
            <div>
              <label className="label" htmlFor="name">Section name</label>
              <input id="name" name="name" required className="input" placeholder="Pediatric Dentistry" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="code">Code</label>
                <input id="code" name="code" required maxLength={6} className="input uppercase" placeholder="PEDO" />
              </div>
              <div>
                <label className="label" htmlFor="capacity">Capacity</label>
                <input id="capacity" name="capacity" type="number" min={1} defaultValue={8} className="input" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="description">Description</label>
              <textarea id="description" name="description" className="textarea min-h-[88px]" placeholder="What the section treats and who works in it." />
            </div>
            <div className="border-t border-line pt-4">
              <ToothButton size="sm">Create section</ToothButton>
            </div>
          </form>

          <div className="mt-6 rounded-2xl bg-tint/70 px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Section rules</p>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-ink/55">
              <li>Only open sections appear in the patient booking flow.</li>
              <li>Closing a section keeps its cases and slots for the record.</li>
              <li>Slots can only be created inside an open section.</li>
            </ul>
          </div>
        </Card>
      </div>
    </>
  );
}
