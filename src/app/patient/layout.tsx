import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import Shell from '@/components/Shell';

export const dynamic = 'force-dynamic';

const NAV = [
  { href: '/patient', label: 'Overview', icon: 'home' },
  { href: '/patient/book', label: 'Book appointment', icon: 'calendar' },
  { href: '/patient/appointments', label: 'My appointments', icon: 'clock' },
  { href: '/patient/progress', label: 'Treatment progress', icon: 'chart' },
  { href: '/patient/profile', label: 'Medical profile', icon: 'user' },
  { href: '/patient/notifications', label: 'Notifications', icon: 'bell' }
];

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole('PATIENT');
  const unread = await prisma.notification.count({ where: { userId: user.id, isRead: false } });

  const nav = NAV.map((item) =>
    item.href === '/patient/notifications' ? { ...item, badge: unread || undefined } : item
  );

  return (
    <Shell
      user={{ fullName: user.fullName, email: user.email, role: user.role }}
      roleLabel="Patient portal"
      nav={nav}
      root="/patient"
      notificationHref="/patient/notifications"
      notificationCount={unread}
    >
      {children}
    </Shell>
  );
}
