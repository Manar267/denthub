import pathlib

p = pathlib.Path('src/app/admin/sections/page.tsx')
t = p.read_text()

t = t.replace(
    "import ToothButton from '@/components/ToothButton';",
    "import ToothButton from '@/components/ToothButton';\nimport { sectionCode, sectionDescription, sectionName } from '@/lib/format';\nimport { getI18n } from '@/lib/locale';"
)
t = t.replace(
    "  await requireRole('ADMIN');",
    "  await requireRole('ADMIN');\n  const { t } = getI18n();"
)

reps = [
(
'''        eyebrow="Sections"
        title="University dental sections"
        subtitle="Each section owns its capacity, its slots and the cases routed to it. Closing a section stops new bookings without deleting history."''',
'''        eyebrow={t['as.eyebrow']}
        title={t['as.title']}
        subtitle={t['as.subtitle']}'''
),
(
'''          <CardTitle title={`Sections (${sections.length})`} hint="Capacity is the number of patients the section accepts per rotation." />''',
'''          <CardTitle title={t['as.cardTitle'].replace('{n}', String(sections.length))} hint={t['as.cardHint']} />'''
),
(
'''                  <th>Section</th>
                  <th>Capacity</th>
                  <th>Open slots</th>
                  <th>Cases</th>
                  <th>Students</th>
                  <th>State</th>''',
'''                  <th>{t['as.thSection']}</th>
                  <th>{t['as.thCapacity']}</th>
                  <th>{t['as.thSlots']}</th>
                  <th>{t['as.thCases']}</th>
                  <th>{t['as.thStudents']}</th>
                  <th>{t['as.thState']}</th>'''
),
(
'''                        <span className="chip">{s.code}</span>
                        <div>
                          <p className="text-[13px] font-semibold text-ink">{s.name}</p>
                          <p className="max-w-[260px] truncate text-[11px] text-ink/40">{s.description}</p>
                        </div>''',
'''                        <span className="chip">{sectionCode(s)}</span>
                        <div>
                          <p className="text-[13px] font-semibold text-ink">{sectionName(s)}</p>
                          <p className="max-w-[260px] truncate text-[11px] text-ink/40">{sectionDescription(s)}</p>
                        </div>'''
),
(
'''                    <td>{s.isActive ? <Badge tone="success">open</Badge> : <Badge tone="danger">closed</Badge>}</td>''',
'''                    <td>
                      {s.isActive ? (
                        <Badge tone="success">{t['as.open']}</Badge>
                      ) : (
                        <Badge tone="danger">{t['as.closed']}</Badge>
                      )}
                    </td>'''
),
(
'''                          {s.isActive ? 'Close' : 'Reopen'}''',
'''                          {s.isActive ? t['as.close'] : t['as.reopen']}'''
),
(
'''          <CardTitle title="Create a section" hint="Code is unique and appears on every case and slot." />''',
'''          <CardTitle title={t['as.createTitle']} hint={t['as.createHint']} />'''
),
(
'''              <label className="label" htmlFor="name">Section name</label>
              <input id="name" name="name" required className="input" placeholder="Pediatric Dentistry" />''',
'''              <label className="label" htmlFor="name">{t['as.name']}</label>
              <input id="name" name="name" required className="input" placeholder={t['as.namePh']} />'''
),
(
'''                <label className="label" htmlFor="code">Code</label>''',
'''                <label className="label" htmlFor="code">{t['as.code']}</label>'''
),
(
'''                <label className="label" htmlFor="capacity">Capacity</label>''',
'''                <label className="label" htmlFor="capacity">{t['as.capacity']}</label>'''
),
(
'''              <label className="label" htmlFor="description">Description</label>
              <textarea id="description" name="description" className="textarea min-h-[88px]" placeholder="What the section treats and who works in it." />''',
'''              <label className="label" htmlFor="description">{t['as.description']}</label>
              <textarea
                id="description"
                name="description"
                className="textarea min-h-[88px]"
                placeholder={t['as.descriptionPh']}
              />'''
),
(
'''              <ToothButton size="sm">Create section</ToothButton>''',
'''              <ToothButton size="sm">{t['as.create']}</ToothButton>'''
),
(
'''            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Section rules</p>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-ink/55">
              <li>Only open sections appear in the patient booking flow.</li>
              <li>Closing a section keeps its cases and slots for the record.</li>
              <li>Slots can only be created inside an open section.</li>
            </ul>''',
'''            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['as.rules']}</p>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-ink/55">
              <li>{t['as.rule1']}</li>
              <li>{t['as.rule2']}</li>
              <li>{t['as.rule3']}</li>
            </ul>'''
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
