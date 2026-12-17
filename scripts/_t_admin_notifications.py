import pathlib

p = pathlib.Path('src/app/admin/notifications/page.tsx')
t = p.read_text()

t = t.replace(
    "import { fmtDateTime, timeAgo } from '@/lib/format';",
    "import { fmtDateTime, notificationBody, notificationTitle, timeAgo } from '@/lib/format';\nimport { getI18n } from '@/lib/locale';"
)
t = t.replace(
    "  const admin = await requireRole('ADMIN');",
    "  const admin = await requireRole('ADMIN');\n  const { t } = getI18n();"
)

reps = [
(
'''        eyebrow="Communication"
        title="Broadcast a message"
        subtitle="Send a clinic-wide notice to patients, students or everyone. Each recipient gets their own notification in their inbox."''',
'''        eyebrow={t['an.eyebrow']}
        title={t['an.title']}
        subtitle={t['an.subtitle']}'''
),
(
'''          <CardTitle title="New message" hint={`Audience: ${byRole.PATIENT ?? 0} patients · ${byRole.STUDENT ?? 0} students.`} />''',
'''          <CardTitle
            title={t['an.newMessage']}
            hint={t['an.audienceHint']
              .replace('{patients}', String(byRole.PATIENT ?? 0))
              .replace('{students}', String(byRole.STUDENT ?? 0))}
          />'''
),
(
'''              <label className="label" htmlFor="audience">Audience</label>
              <select id="audience" name="audience" className="select" defaultValue="ALL">
                <option value="ALL">Everyone (patients and students)</option>
                <option value="PATIENT">Patients only</option>
                <option value="STUDENT">Dental students only</option>
              </select>''',
'''              <label className="label" htmlFor="audience">{t['an.audience']}</label>
              <select id="audience" name="audience" className="select" defaultValue="ALL">
                <option value="ALL">{t['an.audAll']}</option>
                <option value="PATIENT">{t['an.audPatients']}</option>
                <option value="STUDENT">{t['an.audStudents']}</option>
              </select>'''
),
(
'''              <label className="label" htmlFor="title">Subject</label>
              <input id="title" name="title" required className="input" placeholder="Clinic closed on Sunday" />''',
'''              <label className="label" htmlFor="title">{t['an.subject']}</label>
              <input id="title" name="title" required className="input" placeholder={t['an.subjectPh']} />'''
),
(
'''              <label className="label" htmlFor="body">Message</label>
              <textarea id="body" name="body" required className="textarea min-h-[130px]" placeholder="Explain what changes, when, and what the reader should do." />''',
'''              <label className="label" htmlFor="body">{t['an.message']}</label>
              <textarea
                id="body"
                name="body"
                required
                className="textarea min-h-[130px]"
                placeholder={t['an.messagePh']}
              />'''
),
(
'''              <ToothButton size="sm">Send broadcast</ToothButton>
              <p className="text-[11.5px] text-ink/45">One notification row per recipient, so read state stays per user.</p>''',
'''              <ToothButton size="sm">{t['an.send']}</ToothButton>
              <p className="text-[11.5px] text-ink/45">{t['an.sendNote']}</p>'''
),
(
'''            <CardTitle title="Recent notifications" hint="Across every account, newest first." />''',
'''            <CardTitle title={t['an.recent']} hint={t['an.recentHint']} />'''
),
(
'''                      <p className="truncate text-[12.5px] font-semibold text-ink">{n.title}</p>
                      <Badge tone={n.isRead ? 'muted' : 'info'}>{n.isRead ? 'read' : 'unread'}</Badge>''',
'''                      <p className="truncate text-[12.5px] font-semibold text-ink">{notificationTitle(n)}</p>
                      <Badge tone={n.isRead ? 'muted' : 'info'}>{n.isRead ? t['an.read'] : t['an.unread']}</Badge>'''
),
(
'''            <CardTitle title="Your inbox" hint="Notifications addressed to the administrator account." />''',
'''            <CardTitle title={t['an.inbox']} hint={t['an.inboxHint']} />'''
),
(
'''                  <p className="text-[12.5px] font-semibold text-ink">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-ink/55">{n.body}</p>''',
'''                  <p className="text-[12.5px] font-semibold text-ink">{notificationTitle(n)}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-ink/55">
                    {notificationBody(n)}
                  </p>'''
),
(
'''              {mine.length === 0 ? <p className="text-[13px] text-ink/50">No message for you.</p> : null}''',
'''              {mine.length === 0 ? <p className="text-[13px] text-ink/50">{t['an.noMessage']}</p> : null}'''
),
]

missing = []
for a, b in reps:
    if a in t:
        t = t.replace(a, b, 1)
    else:
        missing.append(a.strip()[:70])

p.write_text(t)
print('missing:', missing)
