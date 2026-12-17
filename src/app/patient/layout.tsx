import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import Shell from '@/components/Shell';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

const NAV = [
  { href: '/patient', label: 'nav.overview', icon: 'home' },
  { href: '/patient/book', label: 'nav.book', icon: 'calendar' },
  { href: '/patient/appointments', label: 'nav.appointments', icon: 'clock' },
  { href: '/patient/progress', label: 'nav.progress', icon: 'chart' },
  { href: '/patient/profile', label: 'nav.profile', icon: 'user' },
  { href: '/patient/notifications', label: 'nav.notifications', icon: 'bell' }
];

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole('PATIENT');
  const unread = await prisma.notification.count({ where: { userId: user.id, isRead: false } });
  const { t } = getI18n();

  const nav = NAV.map((item) => ({
    ...item,
    label: t[item.label as keyof typeof t],
    ...(item.href === '/patient/notifications' && unread ? { badge: unread } : {})
  }));

  return (
    <Shell
      user={{ fullName: user.fullName, email: user.email, role: user.role }}
      roleLabel={t['app.role.patient']}
      nav={nav}
      root="/patient"
      notificationHref="/patient/notifications"
      notificationCount={unread}
    >
      {children}
    </Shell>
  );
}
