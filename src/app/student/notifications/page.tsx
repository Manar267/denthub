import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import Inbox from '@/components/Inbox';

export const dynamic = 'force-dynamic';

export default async function StudentNotificationsPage({
  searchParams
}: {
  searchParams: { filter?: string };
}) {
  const user = await requireRole('STUDENT');
  const filter = searchParams.filter === 'unread' ? 'unread' : 'all';

  const [items, unread, total] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user.id, ...(filter === 'unread' ? { isRead: false } : {}) },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
    prisma.notification.count({ where: { userId: user.id } })
  ]);

  return <Inbox items={items} unread={unread} total={total} filter={filter} basePath="/student/notifications" />;
}
