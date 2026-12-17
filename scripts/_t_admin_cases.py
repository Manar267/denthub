import pathlib

p = pathlib.Path('src/app/admin/cases/page.tsx')
t = p.read_text()

t = t.replace(
    "import { caseTitle, fmtDate, sectionCode } from '@/lib/format';",
    "import { caseTitle, fmtDate, sectionCode } from '@/lib/format';\nimport { getI18n } from '@/lib/locale';"
)
t = t.replace(
    "  await requireRole('ADMIN');\n  const status =",
    "  await requireRole('ADMIN');\n  const { t } = getI18n();\n  const status ="
)

reps = [
(
'''        eyebrow="Patient cases"
        title="Case review and assignment"
        subtitle="Watch the queue, assign a case when a student is not picking it up, and close cases that are finished."''',
'''        eyebrow={t['ac.eyebrow']}
        title={t['ac.title']}
        subtitle={t['ac.subtitle']}'''
),
(
'''        {tabs.map((t) => (
          <Link
            key={t}
            href={`/admin/cases?status=${t}`}
            className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
              (status ?? 'all') === t ? 'bg-action text-white' : 'bg-tint text-ink/60 hover:text-actionDeep'
            }`}
          >
            {t === 'all' ? 'All cases' : t.replace('_', ' ').toLowerCase()}
          </Link>
        ))}''',
'''        {tabs.map((tab) => (
          <Link
            key={tab}
            href={`/admin/cases?status=${tab}`}
            className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
              (status ?? 'all') === tab ? 'bg-action text-white' : 'bg-tint text-ink/60 hover:text-actionDeep'
            }`}
          >
            {tab === 'all' ? t['ac.allCases'] : label(tab)}
          </Link>
        ))}'''
),
(
'''                    {c.urgency.toLowerCase()}''',
'''                    {label(c.urgency)}'''
),
(
'''                  {c.patient.fullName} · opened {fmtDate(c.createdAt)}
                  {c.assignment ? ` · ${c.assignment.student.fullName}` : ' · unassigned'}
                  {c.plan ? ` · ${c.plan.sessions.filter((s) => s.status === 'COMPLETED').length}/${c.plan.expectedSessions} sessions` : ''}''',
'''                  {c.patient.fullName} · {t['sc.opened']} <span dir="ltr">{fmtDate(c.createdAt)}</span>
                  {c.assignment ? ` · ${c.assignment.student.fullName}` : ` · ${t['ac.unassigned']}`}
                  {c.plan
                    ? ` · ${t['ac.sessionRatio']
                        .replace('{done}', String(c.plan.sessions.filter((s) => s.status === 'COMPLETED').length))
                        .replace('{total}', String(c.plan.expectedSessions))}`
                    : ''}'''
),
(
'''                      <option value="">Assign to…</option>''',
'''                      <option value="">{t['ac.assignTo']}</option>'''
),
(
'''                    <button type="submit" className="pill-primary px-4 py-2 text-[12px]">Assign</button>''',
'''                    <button type="submit" className="pill-primary px-4 py-2 text-[12px]">
                      {t['ac.assign']}
                    </button>'''
),
(
'''                    <input name="reviewNote" className="input w-[170px] py-2 text-[12px]" placeholder="Closing note" />
                    <button type="submit" className="pill-line px-4 py-2 text-[12px]">Close</button>''',
'''                    <input
                      name="reviewNote"
                      className="input w-[170px] py-2 text-[12px]"
                      placeholder={t['ac.closingNote']}
                    />
                    <button type="submit" className="pill-line px-4 py-2 text-[12px]">
                      {t['ac.close']}
                    </button>'''
),
(
'''                    Open file''',
'''                    {t['ac.openFile']}'''
),
(
'''        {cases.length === 0 ? <p className="text-[13px] text-ink/50">No case in this state.</p> : null}''',
'''        {cases.length === 0 ? <p className="text-[13px] text-ink/50">{t['ac.empty']}</p> : null}'''
),
("import { Badge, Banner, Card, CardTitle, PageHeader, StatusBadge } from '@/components/ui';",
 "import { Badge, Banner, Card, CardTitle, PageHeader, StatusBadge, label } from '@/components/ui';"),
]

missing = []
for a, b in reps:
    if a in t:
        t = t.replace(a, b, 1)
    else:
        missing.append(a.strip()[:70])

p.write_text(t)
print('missing:', missing)
