import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import Shell from '@/components/Shell';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

const NAV = [
  { href: '/admin', label: 'nav.overview', icon: 'home' },
  { href: '/admin/sections', label: 'nav.sections', icon: 'layers' },
  { href: '/admin/slots', label: 'nav.slots', icon: 'calendar' },
  { href: '/admin/cases', label: 'nav.adminCases', icon: 'folder' },
  { href: '/admin/payments', label: 'nav.payments', icon: 'card' },
  { href: '/admin/users', label: 'nav.users', icon: 'users' },
  { href: '/admin/notifications', label: 'nav.broadcast', icon: 'megaphone' }
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole('ADMIN');
  const unread = await prisma.notification.count({ where: { userId: user.id, isRead: false } });
  const { t } = getI18n();

  const nav = NAV.map((item) => ({
    ...item,
    label: t[item.label as keyof typeof t],
    ...(item.href === '/admin/notifications' && unread ? { badge: unread } : {})
  }));

  return (
    <Shell
      user={{ fullName: user.fullName, email: user.email, role: user.role }}
      roleLabel={t['app.role.admin']}
      nav={nav}
      root="/admin"
      notificationHref="/admin/notifications"
      notificationCount={unread}
    >
      {children}
    </Shell>
  );
}
