import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { toggleUserActiveAction, verifyPatientAction } from '@/lib/actions/admin';
import { Avatar, Badge, Banner, Card, CardTitle, PageHeader, StatusBadge } from '@/components/ui';
import { fmtDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function UsersPage({
  searchParams
}: {
  searchParams: { role?: string; ok?: string; error?: string };
}) {
  await requireRole('ADMIN');
  const role = searchParams.role && searchParams.role !== 'all' ? searchParams.role : undefined;

  const [users, pending] = await Promise.all([
    prisma.user.findMany({
      where: role ? { role } : {},
      include: { patientProfile: true, studentProfile: { include: { section: true } } },
      orderBy: [{ role: 'asc' }, { fullName: 'asc' }]
    }),
    prisma.patientProfile.findMany({
      where: { verificationStatus: 'PENDING' },
      include: { user: true },
      orderBy: { createdAt: 'asc' }
    })
  ]);

  const tabs = ['all', 'PATIENT', 'STUDENT', 'ADMIN'];

  return (
    <>
      <PageHeader
        eyebrow="Accounts"
        title="Users and identity verification"
        subtitle="Only a verified patient can book and hold a case. Every decision here is written to the audit log with the admin ID."
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="space-y-5">
        <Card>
          <CardTitle
            title={`Identity verification queue (${pending.length})`}
            hint="Review the submitted national ID, then approve, reject, or ask for re-submission."
            action={<Badge tone={pending.length ? 'warn' : 'success'}>{pending.length ? 'action needed' : 'clear'}</Badge>}
          />
          {pending.length === 0 ? (
            <p className="rounded-2xl bg-tint/60 px-4 py-6 text-center text-[13px] text-ink/50">
              No patient is waiting for verification.
            </p>
          ) : (
            <div className="space-y-3">
              {pending.map((p) => (
                <div key={p.id} className="rounded-xl2 border border-line p-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={p.user.fullName} size={38} />
                      <div>
                        <p className="text-[14px] font-bold text-ink">{p.user.fullName}</p>
                        <p className="text-[11.5px] text-ink/50">
                          {p.user.email} · submitted {fmtDate(p.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-tint px-3 py-2">
                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink/40">National ID</p>
                      <p className="font-mono text-[12px] font-semibold text-ink">{p.nationalId ?? 'not provided'}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                    <form action={verifyPatientAction} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="profileId" value={p.id} />
                      <input name="note" className="input w-[220px] py-2 text-[12px]" placeholder="Note to the patient (optional)" />
                      <button type="submit" name="decision" value="VERIFIED" className="pill-primary px-4 py-2 text-[12px]">
                        Approve
                      </button>
                      <button type="submit" name="decision" value="PENDING" className="pill-line px-4 py-2 text-[12px]">
                        Request re-submission
                      </button>
                      <button type="submit" name="decision" value="REJECTED" className="pill-danger px-4 py-2 text-[12px]">
                        Reject
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardTitle
            title={`All accounts (${users.length})`}
            action={
              <div className="flex gap-1.5">
                {tabs.map((t) => (
                  <Link
                    key={t}
                    href={`/admin/users?role=${t}`}
                    className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold ${
                      (role ?? 'all') === t ? 'bg-action text-white' : 'bg-tint text-ink/60'
                    }`}
                  >
                    {t === 'all' ? 'All' : t.toLowerCase()}
                  </Link>
                ))}
              </div>
            }
          />
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Identifier</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={u.fullName} size={28} />
                        <div>
                          <p className="text-[12.5px] font-semibold text-ink">{u.fullName}</p>
                          <p className="text-[10.5px] text-ink/40">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge tone={u.role === 'ADMIN' ? 'info' : u.role === 'STUDENT' ? 'neutral' : 'muted'}>
                        {u.role.toLowerCase()}
                      </Badge>
                    </td>
                    <td className="font-mono text-[11.5px] text-ink/55">
                      {u.studentProfile?.universityId ?? u.patientProfile?.nationalId?.slice(-6) ?? '—'}
                    </td>
                    <td>
                      {u.role === 'PATIENT' && u.patientProfile ? (
                        <StatusBadge status={u.patientProfile.verificationStatus} />
                      ) : (
                        <Badge tone={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'active' : 'disabled'}</Badge>
                      )}
                    </td>
                    <td className="text-ink/45">{fmtDate(u.createdAt)}</td>
                    <td className="text-right">
                      {u.role !== 'ADMIN' ? (
                        <form action={toggleUserActiveAction}>
                          <input type="hidden" name="userId" value={u.id} />
                          <button type="submit" className="text-[11.5px] font-semibold text-ink/45 hover:text-[#9B3A46]">
                            {u.isActive ? 'Deactivate' : 'Reactivate'}
                          </button>
                        </form>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
