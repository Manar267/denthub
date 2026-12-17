import pathlib

p = pathlib.Path('src/app/admin/slots/page.tsx')
t = p.read_text()

t = t.replace(
    "import { dayKey, fmtDayLong, fmtTime, sectionName } from '@/lib/format';",
    "import { dayKey, fmtDayLong, fmtTime, sectionCode, sectionName, slotRoom } from '@/lib/format';\nimport { getI18n } from '@/lib/locale';"
)
t = t.replace(
    "  await requireRole('ADMIN');",
    "  await requireRole('ADMIN');\n  const { t } = getI18n();"
)

reps = [
(
'''        eyebrow="Scheduling"
        title="Appointment slots"
        subtitle="Publish the chairs the clinic can offer this week. Cancelling a slot releases every booking on it and notifies those patients."''',
'''        eyebrow={t['asl.eyebrow']}
        title={t['asl.title']}
        subtitle={t['asl.subtitle']}'''
),
(
'''            <EmptyState title="No upcoming slot" body="Publish the first slot with the form on the right." />''',
'''            <EmptyState title={t['asl.emptyTitle']} body={t['asl.emptyBody']} />'''
),
(
'''                  hint={`${daySlots.length} slots · ${daySlots.reduce((n, s) => n + s.booked, 0)} booked`}''',
'''                  hint={t['asl.dayHint']
                    .replace('{slots}', String(daySlots.length))
                    .replace('{booked}', String(daySlots.reduce((n, s) => n + s.booked, 0)))}'''
),
(
'''                            {s.room} · {s.durationMin} min · {s.booked}/{s.capacity} booked''',
'''                            {slotRoom(s)} · {t['asl.min'].replace('{n}', String(s.durationMin))} ·{' '}
                            {t['asl.booked'].replace('{booked}', String(s.booked)).replace('{capacity}', String(s.capacity))}'''
),
(
'''                              Cancel''',
'''                              {t['asl.cancel']}'''
),
(
'''            <CardTitle title="Publish a slot" hint="One slot is one chair at one time." />''',
'''            <CardTitle title={t['asl.publish']} hint={t['asl.publishHint']} />'''
),
(
'''                <label className="label" htmlFor="sectionId">Section</label>''',
'''                <label className="label" htmlFor="sectionId">{t['as.section']}</label>'''
),
(
'''                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>''',
'''                    <option key={s.id} value={s.id}>
                      {sectionName(s)} ({sectionCode(s)})
                    </option>'''
),
(
'''                  <label className="label" htmlFor="date">Date</label>''',
'''                  <label className="label" htmlFor="date">{t['asl.date']}</label>'''
),
(
'''                  <label className="label" htmlFor="time">Time</label>''',
'''                  <label className="label" htmlFor="time">{t['asl.time']}</label>'''
),
(
'''                  <label className="label" htmlFor="durationMin">Minutes</label>''',
'''                  <label className="label" htmlFor="durationMin">{t['asl.minutes']}</label>'''
),
(
'''                  <label className="label" htmlFor="capacity">Capacity</label>''',
'''                  <label className="label" htmlFor="capacity">{t['as.capacity']}</label>'''
),
(
'''                <label className="label" htmlFor="room">Room</label>
                <input id="room" name="room" className="input" placeholder="Clinic A · chair 2" />''',
'''                <label className="label" htmlFor="room">{t['asl.room']}</label>
                <input id="room" name="room" className="input" placeholder={t['asl.roomPh']} />'''
),
(
'''                <ToothButton size="sm">Publish slot</ToothButton>''',
'''                <ToothButton size="sm">{t['asl.publishBtn']}</ToothButton>'''
),
(
'''            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">Scheduling rules</p>
            <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink/60">
              <li>A slot cannot be created twice at the same time in the same section.</li>
              <li>Patients see only slots that are open and in the future.</li>
              <li>Cancelling a slot cancels its bookings and notifies each patient.</li>
            </ul>''',
'''            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">{t['asl.rules']}</p>
            <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink/60">
              <li>{t['asl.rule1']}</li>
              <li>{t['asl.rule2']}</li>
              <li>{t['asl.rule3']}</li>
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
