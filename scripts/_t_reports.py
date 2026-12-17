import pathlib

p = pathlib.Path('src/app/student/reports/page.tsx')
t = p.read_text()

t = t.replace(
    "import { fmtDate } from '@/lib/format';",
    "import { caseTitle, fmtDate, sectionName, sessionProcedure } from '@/lib/format';\nimport { getI18n } from '@/lib/locale';"
)
t = t.replace(
    "  const user = await requireRole('STUDENT');",
    "  const user = await requireRole('STUDENT');\n  const { t } = getI18n();"
)

reps = [
(
'''        eyebrow="Clinical reports"
        title="Reports and clinical notes"
        subtitle="Write a report for every completed session. Only you and the clinic administrator can read it."
        actions={<Link href="/student/sessions" className="pill-line">Log a session</Link>}''',
'''        eyebrow={t['sr.eyebrow']}
        title={t['sr.title']}
        subtitle={t['sr.subtitle']}
        actions={<Link href="/student/sessions" className="pill-line">{t['scd.logSession']}</Link>}'''
),
(
'''            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Completed sessions</p>
            <span className="text-[11px] text-ink/40">{pending.length} without a report</span>''',
'''            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['sr.completedSessions']}</p>
            <span className="text-[11px] text-ink/40">
              {t['sr.withoutReport'].replace('{n}', String(pending.length))}
            </span>'''
),
(
'''                  Session {s.sessionNumber} · {s.procedure}''',
'''                  {t['sd.session']} {s.sessionNumber} · {sessionProcedure(s)}'''
),
(
'''                {s.plan.case.title} · {s.completedAt ? fmtDate(s.completedAt) : ''}''',
'''                {caseTitle(s.plan.case)} · <span dir="ltr">{s.completedAt ? fmtDate(s.completedAt) : ''}</span>'''
),
(
'''            <EmptyState title="No completed session" body="A report can be written only after a session is completed." />''',
'''            <EmptyState title={t['sr.noSessions']} body={t['sr.noSessionsBody']} />'''
),
(
'''                title={selected.report ? 'Edit report' : 'New clinical report'}
                hint={`${selected.plan.case.patient.fullName} · ${selected.plan.case.section.name} · session ${selected.sessionNumber}`}''',
'''                title={selected.report ? t['sr.editTitle'] : t['sr.newTitle']}
                hint={`${selected.plan.case.patient.fullName} · ${sectionName(selected.plan.case.section)} · ${t['sd.session']} ${selected.sessionNumber}`}'''
),
(
'''                  <label className="label" htmlFor="title">Report title</label>''',
'''                  <label className="label" htmlFor="title">{t['sr.reportTitle']}</label>'''
),
(
'''                    defaultValue={selected.report?.title ?? `Session ${selected.sessionNumber} · ${selected.procedure}`}''',
'''                    defaultValue={
                      selected.report?.title ??
                      `${t['sd.session']} ${selected.sessionNumber} · ${sessionProcedure(selected)}`
                    }'''
),
(
'''                  <label className="label" htmlFor="findings">Clinical findings</label>''',
'''                  <label className="label" htmlFor="findings">{t['sr.findings']}</label>'''
),
(
'''                    placeholder="What you observed: tooth, surfaces, periodontal state, radiographs."''',
'''                    placeholder={t['sr.findingsPh']}'''
),
(
'''                    <label className="label" htmlFor="diagnosis">Diagnosis</label>''',
'''                    <label className="label" htmlFor="diagnosis">{t['sr.diagnosis']}</label>'''
),
(
'''                    <label className="label" htmlFor="treatment">Treatment performed</label>''',
'''                    <label className="label" htmlFor="treatment">{t['sr.treatment']}</label>'''
),
(
'''                  <label className="label" htmlFor="recommendations">Recommendations</label>''',
'''                  <label className="label" htmlFor="recommendations">{t['sr.recommendations']}</label>'''
),
(
'''                    placeholder="Follow-up interval, home care, next visit."''',
'''                    placeholder={t['sr.recommendationsPh']}'''
),
(
'''                  <button type="submit" name="intent" value="DRAFT" className="pill-line">
                    Save draft
                  </button>
                  <ToothButton size="sm" name="intent" value="SUBMIT">
                    Submit report
                  </ToothButton>
                  <p className="text-[11.5px] text-ink/45">Submitted reports are locked for the patient record.</p>''',
'''                  <button type="submit" name="intent" value="DRAFT" className="pill-line">
                    {t['sr.saveDraft']}
                  </button>
                  <ToothButton size="sm" name="intent" value="SUBMIT">
                    {t['sr.submit']}
                  </ToothButton>
                  <p className="text-[11.5px] text-ink/45">{t['sr.locked']}</p>'''
),
(
'''              <CardTitle title="Choose a session" hint="Pick a completed session on the left to write or edit its report." />''',
'''              <CardTitle title={t['sr.chooseSession']} hint={t['sr.chooseHint']} />'''
),
(
'''                <p className="mt-3 text-[14px] font-semibold text-ink">No session selected</p>
                <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink/55">
                  A clinical report is attached to one completed session. You can save it as a draft and submit it
                  when the wording is final.
                </p>''',
'''                <p className="mt-3 text-[14px] font-semibold text-ink">{t['sr.noneTitle']}</p>
                <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink/55">{t['sr.noneBody']}</p>'''
),
(
'''            <CardTitle title={`Submitted reports (${reports.filter((r) => r.report?.status === 'SUBMITTED').length})`} />''',
'''            <CardTitle
              title={t['sr.submittedCount'].replace(
                '{n}',
                String(reports.filter((r) => r.report?.status === 'SUBMITTED').length)
              )}
            />'''
),
(
'''                      {r.plan.case.title} · {r.report?.submittedAt ? `submitted ${fmtDate(r.report.submittedAt)}` : 'draft'}''',
'''                      {caseTitle(r.plan.case)} ·{' '}
                      {r.report?.submittedAt ? (
                        <>
                          {t['sr.submittedOn']} <span dir="ltr">{fmtDate(r.report.submittedAt)}</span>
                        </>
                      ) : (
                        t['sr.draft']
                      )}'''
),
(
'''              {reports.length === 0 ? <p className="text-[13px] text-ink/50">No report written yet.</p> : null}''',
'''              {reports.length === 0 ? <p className="text-[13px] text-ink/50">{t['sr.noneWritten']}</p> : null}'''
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
