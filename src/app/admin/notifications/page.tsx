import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { broadcastAction } from '@/lib/actions/admin';
import { Badge, Banner, Card, CardTitle, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { fmtDateTime, timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminNotificationsPage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const admin = await requireRole('ADMIN');

  const [recent, mine, counts] = await Promise.all([
    prisma.notification.findMany({ include: { user: true }, orderBy: { createdAt: 'desc' }, take: 14 }),
    prisma.notification.findMany({ where: { userId: admin.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.user.groupBy({ by: ['role'], _count: true })
  ]);

  const byRole = Object.fromEntries(counts.map((c) => [c.role, c._count]));

  return (
    <>
      <PageHeader
        eyebrow="Communication"
        title="Broadcast a message"
        subtitle="Send a clinic-wide notice to patients, students or everyone. Each recipient gets their own notification in their inbox."
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Card>
          <CardTitle title="New message" hint={`Audience: ${byRole.PATIENT ?? 0} patients · ${byRole.STUDENT ?? 0} students.`} />
          <form action={broadcastAction} className="space-y-4">
            <div>
              <label className="label" htmlFor="audience">Audience</label>
              <select id="audience" name="audience" className="select" defaultValue="ALL">
                <option value="ALL">Everyone (patients and students)</option>
                <option value="PATIENT">Patients only</option>
                <option value="STUDENT">Dental students only</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="title">Subject</label>
              <input id="title" name="title" required className="input" placeholder="Clinic closed on Sunday" />
            </div>
            <div>
              <label className="label" htmlFor="body">Message</label>
              <textarea id="body" name="body" required className="textarea min-h-[130px]" placeholder="Explain what changes, when, and what the reader should do." />
            </div>
            <div className="flex items-center gap-4 border-t border-line pt-4">
              <ToothButton size="sm">Send broadcast</ToothButton>
              <p className="text-[11.5px] text-ink/45">One notification row per recipient, so read state stays per user.</p>
            </div>
          </form>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardTitle title="Recent notifications" hint="Across every account, newest first." />
            <div className="space-y-3">
              {recent.map((n) => (
                <div key={n.id} className="flex gap-3 border-b border-line pb-3 last:border-0 last:pb-0">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-tint text-actionDeep">
                    <Icon name="bell" size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[12.5px] font-semibold text-ink">{n.title}</p>
                      <Badge tone={n.isRead ? 'muted' : 'info'}>{n.isRead ? 'read' : 'unread'}</Badge>
                    </div>
                    <p className="truncate text-[11.5px] text-ink/50">{n.user.fullName} · {n.type.toLowerCase()}</p>
                    <p className="text-[10.5px] uppercase tracking-[0.08em] text-ink/30">{timeAgo(n.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle title="Your inbox" hint="Notifications addressed to the administrator account." />
            <div className="space-y-2.5">
              {mine.map((n) => (
                <div key={n.id} className="rounded-2xl bg-tint/60 px-4 py-3">
                  <p className="text-[12.5px] font-semibold text-ink">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-ink/55">{n.body}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.08em] text-ink/30">{fmtDateTime(n.createdAt)}</p>
                </div>
              ))}
              {mine.length === 0 ? <p className="text-[13px] text-ink/50">No message for you.</p> : null}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
