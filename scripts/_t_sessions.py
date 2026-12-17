import pathlib

p = pathlib.Path('src/app/student/sessions/page.tsx')
t = p.read_text()

t = t.replace(
    "import { fmtDate, fmtDateTime } from '@/lib/format';",
    "import { caseTitle, fmtDate, sectionCode, sessionProcedure } from '@/lib/format';\nimport { getI18n } from '@/lib/locale';"
)
t = t.replace(
    "  const user = await requireRole('STUDENT');",
    "  const user = await requireRole('STUDENT');\n  const { t } = getI18n();"
)

reps = [
(
'''        eyebrow="Treatment progress"
        title="Log a treatment session"
        subtitle="Record what was done in the chair. Completing a session updates the patient's timeline and their remaining count."
        actions={<Link href="/student/assignments" className="pill-line">My assignments</Link>}''',
'''        eyebrow={t['ss.eyebrow']}
        title={t['ss.title']}
        subtitle={t['ss.subtitle']}
        actions={<Link href="/student/assignments" className="pill-line">{t['scd.myAssignments']}</Link>}'''
),
(
'''          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Choose a case</p>''',
'''          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['ss.chooseCase']}</p>'''
),
(
'''                  <p className="text-[13.5px] font-bold text-ink">{a.case.title}</p>
                  <span className="chip">{a.case.section.code}</span>''',
'''                  <p className="text-[13.5px] font-bold text-ink">{caseTitle(a.case)}</p>
                  <span className="chip">{sectionCode(a.case.section)}</span>'''
),
(
'''                  {a.case.plan ? `${doneCount}/${a.case.plan.expectedSessions} sessions` : 'no plan yet'}''',
'''                  {a.case.plan
                    ? t['ss.caseProgress']
                        .replace('{done}', String(doneCount))
                        .replace('{expected}', String(a.case.plan.expectedSessions))
                    : t['sa.noPlan']}'''
),
(
'''              title="No active case"
              body="Select a case before logging a session."
              action={<Link href="/student/cases" className="pill-soft">Browse cases</Link>}''',
'''              title={t['sa.emptyTitle']}
              body={t['ss.emptyBody']}
              action={<Link href="/student/cases" className="pill-soft">{t['sa.browse']}</Link>}'''
),
(
'''              <CardTitle title="Select a case to continue" hint="Pick one of your active cases on the left." />''',
'''              <CardTitle title={t['ss.selectTitle']} hint={t['ss.selectHint']} />'''
),
(
'''                <p className="mt-3 text-[14px] font-semibold text-ink">Nothing selected yet</p>
                <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink/55">
                  A session can only be logged against a case assigned to you, and only while the plan still has
                  sessions remaining.
                </p>''',
'''                <p className="mt-3 text-[14px] font-semibold text-ink">{t['ss.nothingTitle']}</p>
                <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink/55">{t['ss.nothingBody']}</p>'''
),
(
'''                title="Create the treatment plan"
                hint={`${selected.case.title} · ${selected.case.patient.fullName}`}''',
'''                title={t['ss.createPlanTitle']}
                hint={`${caseTitle(selected.case)} · ${selected.case.patient.fullName}`}'''
),
(
'''                  <label className="label" htmlFor="summary">Plan summary</label>''',
'''                  <label className="label" htmlFor="summary">{t['ss.planSummary']}</label>'''
),
(
'''                    placeholder="What the treatment will involve, visit by visit."''',
'''                    placeholder={t['ss.planSummaryPh']}'''
),
(
'''                  <label className="label" htmlFor="expectedSessions">Expected sessions</label>''',
'''                  <label className="label" htmlFor="expectedSessions">{t['ss.expected']}</label>'''
),
(
'''                  <ToothButton size="sm">Create plan</ToothButton>
                  <p className="text-[11.5px] text-ink/45">The patient is notified as soon as the plan is saved.</p>''',
'''                  <ToothButton size="sm">{t['sa.createPlan']}</ToothButton>
                  <p className="text-[11.5px] text-ink/45">{t['ss.planNotify']}</p>'''
),
(
'''                  title="Session details"
                  hint={`${selected.case.title} · session ${completed + 1} of ${plan.expectedSessions}`}''',
'''                  title={t['ss.detailsTitle']}
                  hint={`${caseTitle(selected.case)} · ${t['ss.sessionOf']
                    .replace('{n}', String(completed + 1))
                    .replace('{total}', String(plan.expectedSessions))}`}'''
),
(
'''                  <span className="text-[12px] font-semibold text-ink/55">{remaining} remaining</span>''',
'''                  <span className="text-[12px] font-semibold text-ink/55">
                    {t['ss.remaining'].replace('{n}', String(remaining))}
                  </span>'''
),
(
'''                    <label className="label" htmlFor="procedure">Procedure performed</label>''',
'''                    <label className="label" htmlFor="procedure">{t['ss.procedure']}</label>'''
),
(
'''                      placeholder="e.g. Scaling and root planing, lower left quadrant"''',
'''                      placeholder={t['ss.procedurePh']}'''
),
(
'''                      <label className="label" htmlFor="durationMin">Duration (minutes)</label>''',
'''                      <label className="label" htmlFor="durationMin">{t['ss.duration']}</label>'''
),
(
'''                      <label className="label" htmlFor="clinicalNotes">Clinical notes (private)</label>''',
'''                      <label className="label" htmlFor="clinicalNotes">{t['ss.notesPrivate']}</label>'''
),
(
'''                      <input id="clinicalNotes" name="clinicalNotes" className="input" placeholder="Findings, anaesthesia, materials" />''',
'''                      <input id="clinicalNotes" name="clinicalNotes" className="input" placeholder={t['ss.notesPrivatePh']} />'''
),
(
'''                    <label className="label" htmlFor="clinicalNotesFull">Session notes for the clinic</label>''',
'''                    <label className="label" htmlFor="clinicalNotesFull">{t['ss.notesClinic']}</label>'''
),
(
'''                      placeholder="Pocket depths, materials used, tolerance, next step."''',
'''                      placeholder={t['ss.notesClinicPh']}'''
),
(
'''                    <ToothButton size="md" disabled={remaining === 0}>
                      Complete session
                    </ToothButton>
                    <p className="text-[11.5px] text-ink/45">
                      Clinical notes are never shown to the patient (LF-15.2).
                    </p>''',
'''                    <ToothButton size="md" disabled={remaining === 0}>
                      {t['ss.complete']}
                    </ToothButton>
                    <p className="text-[11.5px] text-ink/45">{t['ss.notesNote']}</p>'''
),
(
'''                <CardTitle title="Session history" hint="Recorded sessions for this plan." />''',
'''                <CardTitle title={t['ss.history']} hint={t['ss.historyHint']} />'''
),
(
'''                        <th>#</th>
                        <th>Procedure</th>
                        <th>Date</th>
                        <th>Minutes</th>
                        <th>Status</th>''',
'''                        <th>{t['ss.thNum']}</th>
                        <th>{t['ss.thProcedure']}</th>
                        <th>{t['ss.thDate']}</th>
                        <th>{t['ss.thMinutes']}</th>
                        <th>{t['ss.thStatus']}</th>'''
),
(
'''                          <td className="max-w-[280px] truncate">{s.procedure}</td>''',
'''                          <td className="max-w-[280px] truncate">{sessionProcedure(s)}</td>'''
),
(
'''                          <td className="text-ink/60">{s.completedAt ? fmtDate(s.completedAt) : fmtDate(s.scheduledFor)}</td>''',
'''                          <td className="text-ink/60" dir="ltr">
                            {s.completedAt ? fmtDate(s.completedAt) : fmtDate(s.scheduledFor)}
                          </td>'''
),
(
'''                            No session recorded yet.''',
'''                            {t['ss.noSessions']}'''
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
