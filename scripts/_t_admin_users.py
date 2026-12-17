import pathlib

p = pathlib.Path('src/app/admin/users/page.tsx')
t = p.read_text()

t = t.replace(
    "import { fmtDate } from '@/lib/format';",
    "import { fmtDate } from '@/lib/format';\nimport { getI18n } from '@/lib/locale';"
)
t = t.replace(
    "  await requireRole('ADMIN');\n  const role =",
    "  await requireRole('ADMIN');\n  const { t } = getI18n();\n  const role ="
)

reps = [
(
'''        eyebrow="Accounts"
        title="Users and identity verification"
        subtitle="Only a verified patient can book and hold a case. Every decision here is written to the audit log with the admin ID."''',
'''        eyebrow={t['au.eyebrow']}
        title={t['au.title']}
        subtitle={t['au.subtitle']}'''
),
(
'''            title={`Identity verification queue (${pending.length})`}
            hint="Review the submitted national ID, then approve, reject, or ask for re-submission."
            action={<Badge tone={pending.length ? 'warn' : 'success'}>{pending.length ? 'action needed' : 'clear'}</Badge>}''',
'''            title={t['au.queueTitle'].replace('{n}', String(pending.length))}
            hint={t['au.queueHint']}
            action={
              <Badge tone={pending.length ? 'warn' : 'success'}>
                {pending.length ? t['au.actionNeeded'] : t['au.clear']}
              </Badge>
            }'''
),
(
'''              No patient is waiting for verification.''',
'''              {t['au.noPending']}'''
),
(
'''                          {p.user.email} · submitted {fmtDate(p.createdAt)}''',
'''                          {p.user.email} · {t['au.submitted']} <span dir="ltr">{fmtDate(p.createdAt)}</span>'''
),
(
'''                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink/40">National ID</p>
                      <p className="font-mono text-[12px] font-semibold text-ink">{p.nationalId ?? 'not provided'}</p>''',
'''                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink/40">
                        {t['au.nationalId']}
                      </p>
                      <p className="font-mono text-[12px] font-semibold text-ink" dir="ltr">
                        {p.nationalId ?? t['au.notProvided']}
                      </p>'''
),
(
'''                      <input name="note" className="input w-[220px] py-2 text-[12px]" placeholder="Note to the patient (optional)" />
                      <button type="submit" name="decision" value="VERIFIED" className="pill-primary px-4 py-2 text-[12px]">
                        Approve
                      </button>
                      <button type="submit" name="decision" value="PENDING" className="pill-line px-4 py-2 text-[12px]">
                        Request re-submission
                      </button>
                      <button type="submit" name="decision" value="REJECTED" className="pill-danger px-4 py-2 text-[12px]">
                        Reject
                      </button>''',
'''                      <input
                        name="note"
                        className="input w-[220px] py-2 text-[12px]"
                        placeholder={t['au.notePh']}
                      />
                      <button type="submit" name="decision" value="VERIFIED" className="pill-primary px-4 py-2 text-[12px]">
                        {t['au.approve']}
                      </button>
                      <button type="submit" name="decision" value="PENDING" className="pill-line px-4 py-2 text-[12px]">
                        {t['au.requestAgain']}
                      </button>
                      <button type="submit" name="decision" value="REJECTED" className="pill-danger px-4 py-2 text-[12px]">
                        {t['au.reject']}
                      </button>'''
),
(
'''            title={`All accounts (${users.length})`}
            action={
              <div className="flex gap-1.5">
                {tabs.map((t) => (
                  <Link
                    key={t}
                    href={`/admin/users?role=${t}`}
                    className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold ${
                      (role ?? 'all') === t ? 'bg-action text-white' : 'bg-tint text-ink/60'
                    }`}
                  >
                    {t === 'all' ? 'All' : t.toLowerCase()}
                  </Link>
                ))}
              </div>
            }''',
'''            title={t['au.allTitle'].replace('{n}', String(users.length))}
            action={
              <div className="flex gap-1.5">
                {tabs.map((tab) => (
                  <Link
                    key={tab}
                    href={`/admin/users?role=${tab}`}
                    className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold ${
                      (role ?? 'all') === tab ? 'bg-action text-white' : 'bg-tint text-ink/60'
                    }`}
                  >
                    {tab === 'all' ? t['au.all'] : t[`au.role.${tab}`]}
                  </Link>
                ))}
              </div>
            }'''
),
(
'''                  <th>Name</th>
                  <th>Role</th>
                  <th>Identifier</th>
                  <th>Status</th>
                  <th>Joined</th>''',
'''                  <th>{t['au.thName']}</th>
                  <th>{t['au.thRole']}</th>
                  <th>{t['au.thIdentifier']}</th>
                  <th>{t['au.thStatus']}</th>
                  <th>{t['au.thJoined']}</th>'''
),
(
'''                        {u.role.toLowerCase()}''',
'''                        {t[`au.role.${u.role}`]}'''
),
(
'''                        <Badge tone={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'active' : 'disabled'}</Badge>''',
'''                        <Badge tone={u.isActive ? 'success' : 'danger'}>
                          {u.isActive ? t['au.active'] : t['au.disabled']}
                        </Badge>'''
),
(
'''                    <td className="text-ink/45">{fmtDate(u.createdAt)}</td>''',
'''                    <td className="text-ink/45" dir="ltr">
                      {fmtDate(u.createdAt)}
                    </td>'''
),
(
'''                            {u.isActive ? 'Deactivate' : 'Reactivate'}''',
'''                            {u.isActive ? t['au.deactivate'] : t['au.reactivate']}'''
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
