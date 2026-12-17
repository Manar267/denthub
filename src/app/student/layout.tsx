import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import Shell from '@/components/Shell';

export const dynamic = 'force-dynamic';

const NAV = [
  { href: '/student', label: 'Overview', icon: 'home' },
  { href: '/student/cases', label: 'Available cases', icon: 'folder' },
  { href: '/student/assignments', label: 'My assignments', icon: 'clipboard' },
  { href: '/student/sessions', label: 'Log a session', icon: 'plus' },
  { href: '/student/reports', label: 'Clinical reports', icon: 'chart' },
  { href: '/student/performance', label: 'Performance', icon: 'star' }
];

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole('STUDENT');
  const unread = await prisma.notification.count({ where: { userId: user.id, isRead: false } });

  return (
    <Shell
      user={{ fullName: user.fullName, email: user.email, role: user.role }}
      roleLabel="Student portal"
      nav={NAV}
      root="/student"
      notificationHref="/student"
      notificationCount={unread}
    >
      {children}
    </Shell>
  );
}
