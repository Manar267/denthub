import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { markAllReadAction, markNotificationReadAction } from '@/lib/actions/patient';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';
import { notificationBody, notificationTitle, timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

const TYPE_ICON: Record<string, string> = {
  BOOKING: 'calendar',
  APPOINTMENT: 'clock',
  CASE: 'folder',
  TREATMENT: 'chart',
  REPORT: 'clipboard',
  PAYMENT: 'card',
  SYSTEM: 'bell'
};

export default async function NotificationsPage({
  searchParams
}: {
  searchParams: { filter?: string };
}) {
  const user = await requireRole('PATIENT');
  const filter = searchParams.filter === 'unread' ? 'unread' : 'all';

  const [notifications, unread] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user.id, ...(filter === 'unread' ? { isRead: false } : {}) },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } })
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        subtitle="Booking confirmations, case updates and clinic messages. Marking a notification as read keeps the list short."
        actions={
          unread > 0 ? (
            <form action={markAllReadAction}>
              <button type="submit" className="pill-line">Mark all as read</button>
            </form>
          ) : null
        }
      />

      <div className="mb-5 inline-flex rounded-full bg-tint p-1">
        <Link
          href="/patient/notifications"
          className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold ${filter === 'all' ? 'bg-white text-actionDeep shadow-softer' : 'text-ink/55'}`}
        >
          All ({notifications.length})
        </Link>
        <Link
          href="/patient/notifications?filter=unread"
          className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold ${filter === 'unread' ? 'bg-white text-actionDeep shadow-softer' : 'text-ink/55'}`}
        >
          Unread ({unread})
        </Link>
      </div>

      <Card className="p-0">
        {notifications.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={filter === 'unread' ? 'You are all caught up' : 'No notifications yet'}
              body="Booking confirmations and case updates will land here."
            />
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {notifications.map((n) => (
              <li key={n.id} className={`flex gap-4 px-6 py-5 ${n.isRead ? '' : 'bg-tint/25'}`}>
                <span
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                    n.isRead ? 'bg-[#F1F6FC] text-ink/40' : 'bg-chip text-actionDeep'
                  }`}
                >
                  <Icon name={TYPE_ICON[n.type] ?? 'bell'} size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p dir="auto" className="text-[14px] font-bold text-ink">{notificationTitle(n)}</p>
                    {!n.isRead ? <span className="h-1.5 w-1.5 rounded-full bg-action" /> : null}
                    <Badge tone={n.isRead ? 'muted' : 'info'}>{n.type.toLowerCase()}</Badge>
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink/60">{notificationBody(n)}</p>
                  <div className="mt-2 flex items-center gap-4">
                    <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink/35">{timeAgo(n.createdAt)}</span>
                    {n.link ? (
                      <Link href={n.link} className="text-[11.5px] font-semibold text-action">
                        Open
                      </Link>
                    ) : null}
                    {!n.isRead ? (
                      <form action={markNotificationReadAction}>
                        <input type="hidden" name="notificationId" value={n.id} />
                        <button type="submit" className="text-[11.5px] font-semibold text-ink/45 hover:text-action">
                          Mark as read
                        </button>
                      </form>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
