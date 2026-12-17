'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';

/** Mark one notification read. Scoped to the signed-in user, whatever their role. */
export async function markNotificationReadAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get('notificationId') ?? '');
  if (!id) return;

  await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { isRead: true } });

  const back = String(formData.get('redirectTo') ?? '');
  const target = back.startsWith('/') ? back : '/';
  revalidatePath(target);
  // a redirect guarantees the inbox and the unread badge are re-rendered from fresh data
  redirect(target);
}

/** Mark every notification of the signed-in user read. */
export async function markAllReadAction(formData: FormData) {
  const user = await requireUser();

  await prisma.notification.updateMany({ where: { userId: user.id, isRead: false }, data: { isRead: true } });

  const back = String(formData.get('redirectTo') ?? '');
  const target = back.startsWith('/') ? back : '/';
  revalidatePath(target);
  redirect(target);
}
