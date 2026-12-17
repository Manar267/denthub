import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import Shell from '@/components/Shell';

export const dynamic = 'force-dynamic';

const NAV = [
  { href: '/admin', label: 'Overview', icon: 'home' },
  { href: '/admin/sections', label: 'Sections', icon: 'layers' },
  { href: '/admin/slots', label: 'Slots', icon: 'calendar' },
  { href: '/admin/cases', label: 'Cases', icon: 'folder' },
  { href: '/admin/payments', label: 'Payments', icon: 'card' },
  { href: '/admin/users', label: 'Users', icon: 'users' },
  { href: '/admin/notifications', label: 'Broadcast', icon: 'megaphone' }
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole('ADMIN');
  const unread = await prisma.notification.count({ where: { userId: user.id, isRead: false } });

  return (
    <Shell
      user={{ fullName: user.fullName, email: user.email, role: user.role }}
      roleLabel="Administrator"
      nav={NAV}
      root="/admin"
      notificationHref="/admin/notifications"
      notificationCount={unread}
    >
      {children}
    </Shell>
  );
}
