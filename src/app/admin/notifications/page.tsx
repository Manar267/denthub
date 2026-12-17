import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { broadcastAction } from '@/lib/actions/admin';
import { markAllReadAction, markNotificationReadAction } from '@/lib/actions/notifications';
import { Badge, Banner, Card, CardTitle, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { fmtDateTime, notificationBody, notificationTitle, timeAgo } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function AdminNotificationsPage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const admin = await requireRole('ADMIN');
  const { t } = getI18n();

  const [recent, mine, counts, unreadMine] = await Promise.all([
    prisma.notification.findMany({ include: { user: true }, orderBy: { createdAt: 'desc' }, take: 14 }),
    prisma.notification.findMany({ where: { userId: admin.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.user.groupBy({ by: ['role'], _count: true }),
    prisma.notification.count({ where: { userId: admin.id, isRead: false } })
  ]);

  const byRole = Object.fromEntries(counts.map((c) => [c.role, c._count]));

  return (
    <>
      <PageHeader
        eyebrow={t['an.eyebrow']}
        title={t['an.title']}
        subtitle={t['an.subtitle']}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Card>
          <CardTitle
            title={t['an.newMessage']}
            hint={t['an.audienceHint']
              .replace('{patients}', String(byRole.PATIENT ?? 0))
              .replace('{students}', String(byRole.STUDENT ?? 0))}
          />
          <form action={broadcastAction} className="space-y-4">
            <div>
              <label className="label" htmlFor="audience">{t['an.audience']}</label>
              <select id="audience" name="audience" className="select" defaultValue="ALL">
                <option value="ALL">{t['an.audAll']}</option>
                <option value="PATIENT">{t['an.audPatients']}</option>
                <option value="STUDENT">{t['an.audStudents']}</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="title">{t['an.subject']}</label>
              <input id="title" name="title" required className="input" placeholder={t['an.subjectPh']} />
            </div>
            <div>
              <label className="label" htmlFor="body">{t['an.message']}</label>
              <textarea
                id="body"
                name="body"
                required
                className="textarea min-h-[130px]"
                placeholder={t['an.messagePh']}
              />
            </div>
            <div className="flex items-center gap-4 border-t border-line pt-4">
              <ToothButton size="sm">{t['an.send']}</ToothButton>
              <p className="text-[11.5px] text-ink/45">{t['an.sendNote']}</p>
            </div>
          </form>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardTitle title={t['an.recent']} hint={t['an.recentHint']} />
            <div className="space-y-3">
              {recent.map((n) => (
                <div key={n.id} className="flex gap-3 border-b border-line pb-3 last:border-0 last:pb-0">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-tint text-actionDeep">
                    <Icon name="bell" size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[12.5px] font-semibold text-ink">{notificationTitle(n)}</p>
                      <Badge tone={n.isRead ? 'muted' : 'info'}>{n.isRead ? t['an.read'] : t['an.unread']}</Badge>
                    </div>
                    <p className="truncate text-[11.5px] text-ink/50">{n.user.fullName} · {n.type.toLowerCase()}</p>
                    <p className="text-[10.5px] uppercase tracking-[0.08em] text-ink/30">{timeAgo(n.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle
              title={t['an.inbox']}
              hint={t['an.inboxHint']}
              action={
                unreadMine > 0 ? (
                  <form action={markAllReadAction}>
                    <input type="hidden" name="redirectTo" value="/admin/notifications" />
                    <button type="submit" className="text-[11.5px] font-semibold text-action hover:text-actionDeep">
                      {t['notif.markAll']}
                    </button>
                  </form>
                ) : null
              }
            />
            <div className="space-y-2.5">
              {mine.map((n) => (
                <div key={n.id} className={`rounded-2xl px-4 py-3 ${n.isRead ? 'bg-tint/30' : 'bg-tint/70'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12.5px] font-semibold text-ink">{notificationTitle(n)}</p>
                    {n.isRead ? null : (
                      <form action={markNotificationReadAction}>
                        <input type="hidden" name="notificationId" value={n.id} />
                        <input type="hidden" name="redirectTo" value="/admin/notifications" />
                        <button type="submit" className="shrink-0 text-[10.5px] font-semibold text-ink/40 hover:text-action">
                          {t['notif.markRead']}
                        </button>
                      </form>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-ink/55">
                    {notificationBody(n)}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.08em] text-ink/30">{fmtDateTime(n.createdAt)}</p>
                </div>
              ))}
              {mine.length === 0 ? <p className="text-[13px] text-ink/50">{t['an.noMessage']}</p> : null}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
