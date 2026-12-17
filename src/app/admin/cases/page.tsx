import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { assignCaseAction, closeCaseAction } from '@/lib/actions/admin';
import { Badge, Banner, Card, CardTitle, PageHeader, StatusBadge } from '@/components/ui';
import { caseTitle, fmtDate, sectionCode } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminCasesPage({
  searchParams
}: {
  searchParams: { status?: string; ok?: string; error?: string };
}) {
  await requireRole('ADMIN');
  const status = searchParams.status && searchParams.status !== 'all' ? searchParams.status : undefined;

  const [cases, students] = await Promise.all([
    prisma.patientCase.findMany({
      where: status ? { status } : {},
      include: {
        patient: true,
        section: true,
        assignment: { include: { student: true } },
        plan: { include: { sessions: true } }
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }]
    }),
    prisma.user.findMany({ where: { role: 'STUDENT' }, include: { studentProfile: true }, orderBy: { fullName: 'asc' } })
  ]);

  const tabs = ['all', 'OPEN', 'ASSIGNED', 'IN_TREATMENT', 'COMPLETED', 'CLOSED'];

  return (
    <>
      <PageHeader
        eyebrow="Patient cases"
        title="Case review and assignment"
        subtitle="Watch the queue, assign a case when a student is not picking it up, and close cases that are finished."
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="mb-5 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t}
            href={`/admin/cases?status=${t}`}
            className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
              (status ?? 'all') === t ? 'bg-action text-white' : 'bg-tint text-ink/60 hover:text-actionDeep'
            }`}
          >
            {t === 'all' ? 'All cases' : t.replace('_', ' ').toLowerCase()}
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        {cases.map((c) => (
          <Card key={c.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip">{sectionCode(c.section)}</span>
                  <Badge tone={c.urgency === 'HIGH' ? 'danger' : c.urgency === 'MEDIUM' ? 'warn' : 'neutral'}>
                    {c.urgency.toLowerCase()}
                  </Badge>
                  <StatusBadge status={c.status} />
                </div>
                <h3 className="mt-2 text-[15px] font-bold text-ink">{caseTitle(c)}</h3>
                <p className="mt-0.5 text-[12px] text-ink/50">
                  {c.patient.fullName} · opened {fmtDate(c.createdAt)}
                  {c.assignment ? ` · ${c.assignment.student.fullName}` : ' · unassigned'}
                  {c.plan ? ` · ${c.plan.sessions.filter((s) => s.status === 'COMPLETED').length}/${c.plan.expectedSessions} sessions` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!c.assignment && c.status === 'OPEN' ? (
                  <form action={assignCaseAction} className="flex items-center gap-2">
                    <input type="hidden" name="caseId" value={c.id} />
                    <select name="studentId" required className="select w-[210px] py-2 text-[12.5px]">
                      <option value="">Assign to…</option>
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.fullName} · {s.studentProfile?.universityId}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="pill-primary px-4 py-2 text-[12px]">Assign</button>
                  </form>
                ) : null}
                {c.status !== 'CLOSED' && c.status !== 'COMPLETED' ? (
                  <form action={closeCaseAction} className="flex items-center gap-2">
                    <input type="hidden" name="caseId" value={c.id} />
                    <input name="reviewNote" className="input w-[170px] py-2 text-[12px]" placeholder="Closing note" />
                    <button type="submit" className="pill-line px-4 py-2 text-[12px]">Close</button>
                  </form>
                ) : null}
                {c.assignment ? (
                  <Link href={`/student/cases/${c.id}`} className="text-[11.5px] font-semibold text-action">
                    Open file
                  </Link>
                ) : null}
              </div>
            </div>
          </Card>
        ))}
        {cases.length === 0 ? <p className="text-[13px] text-ink/50">No case in this state.</p> : null}
      </div>
    </>
  );
}
