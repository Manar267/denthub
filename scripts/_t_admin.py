import pathlib

p = pathlib.Path('src/app/admin/page.tsx')
t = p.read_text()

t = t.replace(
    "import { fmtDate, fmtDateTime, fmtMoney, timeAgo } from '@/lib/format';",
    "import { fmtDate, fmtDateTime, fmtMoney, sectionCode, sectionName, timeAgo } from '@/lib/format';\nimport { getI18n } from '@/lib/locale';"
)
t = t.replace(
    "export default async function AdminDashboard() {\n  await requireRole('ADMIN');",
    "export default async function AdminDashboard() {\n  await requireRole('ADMIN');\n  const { t } = getI18n();"
)

reps = [
(
'''        eyebrow={`${fmtDate(new Date())} · clinic operations`}
        title="Clinic overview"
        subtitle="Every section, case and payment in one operational view."
        actions={
          <>
            <Link href="/admin/payments" className="pill-line">Payment queue</Link>
            <Link href="/admin/cases" className="pill-primary">Review cases</Link>
          </>
        }''',
'''        eyebrow={`${t['ad.eyebrow']} · ${fmtDate(new Date())}`}
        title={t['ad.title']}
        subtitle={t['ad.subtitle']}
        actions={
          <>
            <Link href="/admin/payments" className="pill-line">{t['ad.paymentQueue']}</Link>
            <Link href="/admin/cases" className="pill-primary">{t['ad.reviewCases']}</Link>
          </>
        }'''
),
(
'''        <Stat label="Registered users" value={patients + students + 1} icon="users" hint={`${patients} patients · ${students} students`} />
        <Stat label="Upcoming appointments" value={upcomingAppointments} icon="calendar" tone="tint" hint="confirmed slots" />
        <Stat label="Cases in treatment" value={assignedCases} icon="folder" hint={`${openCases} still open`} />
        <Stat label="Pending payments" value={pendingPayments} icon="card" tone="success" hint={fmtMoney(heldAgg._sum.amount ?? 0) + ' held'} />''',
'''        <Stat
          label={t['ad.regUsers']}
          value={patients + students + 1}
          icon="users"
          hint={t['ad.usersHint'].replace('{patients}', String(patients)).replace('{students}', String(students))}
        />
        <Stat
          label={t['ad.upcoming']}
          value={upcomingAppointments}
          icon="calendar"
          tone="tint"
          hint={t['ad.confirmedSlots']}
        />
        <Stat
          label={t['ad.inTreatment']}
          value={assignedCases}
          icon="folder"
          hint={t['ad.stillOpen'].replace('{n}', String(openCases))}
        />
        <Stat
          label={t['ad.pendingPayments']}
          value={pendingPayments}
          icon="card"
          tone="success"
          hint={t['ad.held'].replace('{amount}', fmtMoney(heldAgg._sum.amount ?? 0))}
        />'''
),
(
'''            <CardTitle title="Work queues" hint="What needs an administrator decision today." />''',
'''            <CardTitle title={t['ad.queues']} hint={t['ad.queuesHint']} />'''
),
(
'''                <p className="mt-2 text-[12px] font-semibold text-ink/70">Identities to verify</p>''',
'''                <p className="mt-2 text-[12px] font-semibold text-ink/70">{t['ad.identitiesToVerify']}</p>'''
),
(
'''                <p className="mt-2 text-[12px] font-semibold text-ink/70">Payments to check</p>''',
'''                <p className="mt-2 text-[12px] font-semibold text-ink/70">{t['ad.paymentsToCheck']}</p>'''
),
(
'''                <p className="mt-2 text-[12px] font-semibold text-ink/70">Unassigned cases</p>''',
'''                <p className="mt-2 text-[12px] font-semibold text-ink/70">{t['ad.unassigned']}</p>'''
),
(
'''                <p className="text-[12px] font-semibold text-ink/70">Identity verification progress</p>''',
'''                <p className="text-[12px] font-semibold text-ink/70">{t['ad.verifProgress']}</p>'''
),
(
'''            <CardTitle title="Recent account and case activity" action={<Badge tone="muted">audit log</Badge>} />''',
'''            <CardTitle title={t['ad.activity']} action={<Badge tone="muted">{t['ad.auditLog']}</Badge>} />'''
),
(
'''                    <th>Action</th>
                    <th>Actor</th>
                    <th>Entity</th>
                    <th>When</th>''',
'''                    <th>{t['ad.action']}</th>
                    <th>{t['ad.actor']}</th>
                    <th>{t['ad.entity']}</th>
                    <th>{t['ad.when']}</th>'''
),
(
'''                      <td className="font-semibold text-ink">{a.action.replaceAll('_', ' ').toLowerCase()}</td>
                      <td className="text-ink/60">{a.actor?.fullName ?? 'system'}</td>''',
'''                      <td className="font-semibold text-ink">{actionLabel(a.action, t)}</td>
                      <td className="text-ink/60">{a.actor?.fullName ?? t['ad.system']}</td>'''
),
(
'''            <CardTitle title="Payments waiting for verification" action={<InlineLink href="/admin/payments">Open queue</InlineLink>} />''',
'''            <CardTitle
              title={t['ad.paymentsWaiting']}
              action={<InlineLink href="/admin/payments">{t['ad.openQueue']}</InlineLink>}
            />'''
),
(
'''              {pendingPaymentRows.length === 0 ? <p className="text-[13px] text-ink/50">Queue is clear.</p> : null}''',
'''              {pendingPaymentRows.length === 0 ? (
                <p className="text-[13px] text-ink/50">{t['ad.queueClear']}</p>
              ) : null}'''
),
(
'''            <CardTitle title="This month's top three" hint="Average rating, then completed sessions." />''',
'''            <CardTitle title={t['ad.topThree']} hint={t['ad.topHint']} />'''
),
(
'''                    <p className="text-[10.5px] text-ink/40">{s.section?.code}</p>''',
'''                    <p className="text-[10.5px] text-ink/40">{s.section ? sectionCode(s.section) : '—'}</p>'''
),
(
'''              {top.length === 0 ? <p className="text-[13px] text-ink/50">No reviewed student yet.</p> : null}''',
'''              {top.length === 0 ? <p className="text-[13px] text-ink/50">{t['ad.noReviewed']}</p> : null}'''
),
(
'''            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">Released funds</p>''',
'''            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">{t['ad.releasedFunds']}</p>'''
),
(
'''            <p className="mt-1 text-[12px] text-ink/55">
              platform commission {fmtMoney(released._sum.commission ?? 0)}
            </p>
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink/45">
              Funds are released only after the treatment plan is completed.
            </p>''',
'''            <p className="mt-1 text-[12px] text-ink/55">
              {t['ad.commission'].replace('{amount}', fmtMoney(released._sum.commission ?? 0))}
            </p>
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink/45">{t['ad.releasedNote']}</p>'''
),
(
'''            <CardTitle title="Sections at a glance" />''',
'''            <CardTitle title={t['ad.sectionsGlance']} />'''
),
(
'''                  <span className="text-[12px] font-semibold text-ink">{s.code}</span>
                  <span className="text-[11px] text-ink/45">
                    {s._count.slots} slots · {s._count.cases} cases · {s._count.students} students
                  </span>''',
'''                  <span className="text-[12px] font-semibold text-ink">{sectionName(s)}</span>
                  <span className="text-[11px] text-ink/45">
                    {t['ad.counts']
                      .replace('{slots}', String(s._count.slots))
                      .replace('{cases}', String(s._count.cases))
                      .replace('{students}', String(s._count.students))}
                  </span>'''
),
]

missing = []
for a, b in reps:
    if a in t:
        t = t.replace(a, b, 1)
    else:
        missing.append(a.strip()[:70])

helper = '''
const ACTION_KEYS: Record<string, string> = {
  ASSIGN_CASE: 'ad.act.assignCase',
  BOOK_APPOINTMENT: 'ad.act.book',
  BROADCAST_NOTIFICATION: 'ad.act.broadcast',
  CANCEL_APPOINTMENT: 'ad.act.cancelAppt',
  CANCEL_SLOT: 'ad.act.cancelSlot',
  CLOSE_CASE: 'ad.act.closeCase',
  COMPLETE_SESSION: 'ad.act.completeSession',
  CREATE_SECTION: 'ad.act.createSection',
  CREATE_SLOT: 'ad.act.createSlot',
  CREATE_TREATMENT_PLAN: 'ad.act.createPlan',
  REGISTER_ACCOUNT: 'ad.act.register',
  RELEASE_PAYMENT: 'ad.act.releasePayment',
  SELECT_CASE: 'ad.act.selectCase',
  UPDATE_MEDICAL_PROFILE: 'ad.act.updateProfile',
  VERIFY_PAYMENT: 'ad.act.verifyPayment'
};

function actionLabel(action: string, t: Record<string, string>): string {
  const key = ACTION_KEYS[action];
  if (key && t[key]) return t[key];
  return action.replaceAll('_', ' ').toLowerCase();
}
'''
t = t.replace("export const dynamic = 'force-dynamic';", "export const dynamic = 'force-dynamic';\n" + helper, 1)

p.write_text(t)
print('missing:', missing)
