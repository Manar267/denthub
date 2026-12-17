import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import Shell from '@/components/Shell';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

const NAV = [
  { href: '/student', label: 'nav.overview', icon: 'home' },
  { href: '/student/cases', label: 'nav.cases', icon: 'folder' },
  { href: '/student/assignments', label: 'nav.assignments', icon: 'clipboard' },
  { href: '/student/sessions', label: 'nav.sessions', icon: 'plus' },
  { href: '/student/reports', label: 'nav.reports', icon: 'chart' },
  { href: '/student/performance', label: 'nav.performance', icon: 'star' },
  { href: '/student/notifications', label: 'nav.notifications', icon: 'bell' }
];

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole('STUDENT');
  const unread = await prisma.notification.count({ where: { userId: user.id, isRead: false } });
  const { t } = getI18n();

  const nav = NAV.map((item) => ({
    ...item,
    label: t[item.label as keyof typeof t],
    ...(item.href === '/student/notifications' && unread ? { badge: unread } : {})
  }));

  return (
    <Shell
      user={{ fullName: user.fullName, email: user.email, role: user.role }}
      roleLabel={t['app.role.student']}
      nav={nav}
      root="/student"
      notificationHref="/student/notifications"
      notificationCount={unread}
    >
      {children}
    </Shell>
  );
}
