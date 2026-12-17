import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { toggleUserActiveAction, verifyPatientAction } from '@/lib/actions/admin';
import { Avatar, Badge, Banner, Card, CardTitle, PageHeader, StatusBadge } from '@/components/ui';
import { fmtDate } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

const ROLE_KEYS: Record<string, string> = {
  PATIENT: 'au.role.PATIENT',
  STUDENT: 'au.role.STUDENT',
  ADMIN: 'au.role.ADMIN'
};

function roleLabel(role: string, t: Record<string, string>): string {
  const key = ROLE_KEYS[role];
  return key && t[key] ? t[key] : role.toLowerCase();
}

export default async function UsersPage({
  searchParams
}: {
  searchParams: { role?: string; ok?: string; error?: string };
}) {
  await requireRole('ADMIN');
  const { t } = getI18n();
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
        eyebrow={t['au.eyebrow']}
        title={t['au.title']}
        subtitle={t['au.subtitle']}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="space-y-5">
        <Card>
          <CardTitle
            title={t['au.queueTitle'].replace('{n}', String(pending.length))}
            hint={t['au.queueHint']}
            action={
              <Badge tone={pending.length ? 'warn' : 'success'}>
                {pending.length ? t['au.actionNeeded'] : t['au.clear']}
              </Badge>
            }
          />
          {pending.length === 0 ? (
            <p className="rounded-2xl bg-tint/60 px-4 py-6 text-center text-[13px] text-ink/50">
              {t['au.noPending']}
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
                          {p.user.email} · {t['au.submitted']} <span dir="ltr">{fmtDate(p.createdAt)}</span>
                        </p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-tint px-3 py-2">
                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink/40">
                        {t['au.nationalId']}
                      </p>
                      <p className="font-mono text-[12px] font-semibold text-ink" dir="ltr">
                        {p.nationalId ?? t['au.notProvided']}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                    <form action={verifyPatientAction} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="profileId" value={p.id} />
                      <input
                        name="note"
                        className="input w-[220px] py-2 text-[12px]"
                        placeholder={t['au.notePh']}
                      />
                      <button type="submit" name="decision" value="VERIFIED" className="pill-primary px-4 py-2 text-[12px]">
                        {t['au.approve']}
                      </button>
                      <button type="submit" name="decision" value="PENDING" className="pill-line px-4 py-2 text-[12px]">
                        {t['au.requestAgain']}
                      </button>
                      <button type="submit" name="decision" value="REJECTED" className="pill-danger px-4 py-2 text-[12px]">
                        {t['au.reject']}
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
            title={t['au.allTitle'].replace('{n}', String(users.length))}
            action={
              <div className="flex gap-1.5">
                {tabs.map((tab) => (
                  <Link
                    key={tab}
                    href={`/admin/users?role=${tab}`}
                    className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold ${
                      (role ?? 'all') === tab ? 'bg-action text-white' : 'bg-tint text-ink/60'
                    }`}
                  >
                    {tab === 'all' ? t['au.all'] : roleLabel(tab, t)}
                  </Link>
                ))}
              </div>
            }
          />
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>{t['au.thName']}</th>
                  <th>{t['au.thRole']}</th>
                  <th>{t['au.thIdentifier']}</th>
                  <th>{t['au.thStatus']}</th>
                  <th>{t['au.thJoined']}</th>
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
                        {roleLabel(u.role, t)}
                      </Badge>
                    </td>
                    <td className="font-mono text-[11.5px] text-ink/55">
                      {u.studentProfile?.universityId ?? u.patientProfile?.nationalId?.slice(-6) ?? '—'}
                    </td>
                    <td>
                      {u.role === 'PATIENT' && u.patientProfile ? (
                        <StatusBadge status={u.patientProfile.verificationStatus} />
                      ) : (
                        <Badge tone={u.isActive ? 'success' : 'danger'}>
                          {u.isActive ? t['au.active'] : t['au.disabled']}
                        </Badge>
                      )}
                    </td>
                    <td className="text-ink/45" dir="ltr">
                      {fmtDate(u.createdAt)}
                    </td>
                    <td className="text-right">
                      {u.role !== 'ADMIN' ? (
                        <form action={toggleUserActiveAction}>
                          <input type="hidden" name="userId" value={u.id} />
                          <button type="submit" className="text-[11.5px] font-semibold text-ink/45 hover:text-[#9B3A46]">
                            {u.isActive ? t['au.deactivate'] : t['au.reactivate']}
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
