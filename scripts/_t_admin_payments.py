import pathlib

p = pathlib.Path('src/app/admin/payments/page.tsx')
t = p.read_text()

t = t.replace(
    "import { fmtDate, fmtMoney } from '@/lib/format';",
    "import { caseTitle, fmtDate, fmtMoney } from '@/lib/format';\nimport { getI18n } from '@/lib/locale';"
)
t = t.replace(
    "  await requireRole('ADMIN');\n\n  const [payments",
    "  await requireRole('ADMIN');\n  const { t } = getI18n();\n\n  const [payments"
)

reps = [
(
'''        eyebrow="Finance"
        title="Payment verification"
        subtitle="Match each transfer to its reference, confirm the amount, then release the funds once the treatment is complete."''',
'''        eyebrow={t['ap.eyebrow']}
        title={t['ap.title']}
        subtitle={t['ap.subtitle']}'''
),
(
'''        <Stat label="Awaiting verification" value={pendingAgg._count} icon="card" hint={fmtMoney(pendingAgg._sum.amount ?? 0)} />
        <Stat label="Verified, not released" value={fmtMoney(verifiedAgg._sum.amount ?? 0)} icon="check" tone="tint" hint={`commission ${fmtMoney(verifiedAgg._sum.commission ?? 0)}`} />
        <Stat label="Released" value={fmtMoney(releasedAgg._sum.amount ?? 0)} icon="chart" tone="success" hint={`commission ${fmtMoney(releasedAgg._sum.commission ?? 0)}`} />
        <Stat label="Commission rate" value="15%" icon="spark" hint="applied on verification" />''',
'''        <Stat
          label={t['ap.awaiting']}
          value={pendingAgg._count}
          icon="card"
          hint={fmtMoney(pendingAgg._sum.amount ?? 0)}
        />
        <Stat
          label={t['ap.verifiedNotReleased']}
          value={fmtMoney(verifiedAgg._sum.amount ?? 0)}
          icon="check"
          tone="tint"
          hint={t['ap.commission'].replace('{amount}', fmtMoney(verifiedAgg._sum.commission ?? 0))}
        />
        <Stat
          label={t['ap.released']}
          value={fmtMoney(releasedAgg._sum.amount ?? 0)}
          icon="chart"
          tone="success"
          hint={t['ap.commission'].replace('{amount}', fmtMoney(releasedAgg._sum.commission ?? 0))}
        />
        <Stat label={t['ap.rate']} value="15%" icon="spark" hint={t['ap.rateHint']} />'''
),
(
'''          <CardTitle title={`Verification queue (${pending.length})`} hint="A payment is verified only after the transfer reference is checked." />''',
'''          <CardTitle
            title={t['ap.queueTitle'].replace('{n}', String(pending.length))}
            hint={t['ap.queueHint']}
          />'''
),
(
'''                      {p.reference} · {p.method.replace('_', ' ')} · {fmtDate(p.createdAt)}''',
'''                      {p.reference} · {p.method.replace('_', ' ')} · <span dir="ltr">{fmtDate(p.createdAt)}</span>'''
),
(
'''                    <p className="mt-1 text-[11.5px] text-ink/45">{p.note ?? p.plan?.case.title ?? 'No note'}</p>''',
'''                    <p className="mt-1 text-[11.5px] text-ink/45">
                      {p.note ?? (p.plan?.case ? caseTitle(p.plan.case) : t['ap.noNote'])}
                    </p>'''
),
(
'''                    <p className="text-[11px] text-ink/45">commission {fmtMoney(p.amount * 0.15)}</p>''',
'''                    <p className="text-[11px] text-ink/45">
                      {t['ap.commission'].replace('{amount}', fmtMoney(p.amount * 0.15))}
                    </p>'''
),
(
'''                    <button type="submit" className="pill-primary px-4 py-2 text-[12px]">Verify payment</button>''',
'''                    <button type="submit" className="pill-primary px-4 py-2 text-[12px]">
                      {t['ap.verify']}
                    </button>'''
),
(
'''                    <button type="submit" className="pill-danger px-4 py-2 text-[12px]">Reject</button>''',
'''                    <button type="submit" className="pill-danger px-4 py-2 text-[12px]">
                      {t['ap.reject']}
                    </button>'''
),
(
'''                  <span className="ml-auto text-[11px] text-ink/40">Patient is notified either way.</span>''',
'''                  <span className="ms-auto text-[11px] text-ink/40">{t['ap.notifiedEitherWay']}</span>'''
),
(
'''            {pending.length === 0 ? <p className="text-[13px] text-ink/50">The queue is clear.</p> : null}''',
'''            {pending.length === 0 ? <p className="text-[13px] text-ink/50">{t['ap.queueClear']}</p> : null}'''
),
(
'''          <CardTitle title="All transactions" hint="Verified payments release only when the treatment plan is completed." />''',
'''          <CardTitle title={t['ap.allTx']} hint={t['ap.allTxHint']} />'''
),
(
'''                  <th>Reference</th>
                  <th>Patient</th>
                  <th>Treatment</th>
                  <th>Amount</th>
                  <th>Commission</th>
                  <th>Status</th>''',
'''                  <th>{t['ap.thRef']}</th>
                  <th>{t['ap.thPatient']}</th>
                  <th>{t['ap.thTreatment']}</th>
                  <th>{t['ap.thAmount']}</th>
                  <th>{t['ap.thCommission']}</th>
                  <th>{t['ap.thStatus']}</th>'''
),
(
'''                    <td className="max-w-[220px] truncate text-ink/55">{p.plan?.case.title ?? p.note ?? '—'}</td>''',
'''                    <td className="max-w-[220px] truncate text-ink/55">
                      {p.plan?.case ? caseTitle(p.plan.case) : (p.note ?? '—')}
                    </td>'''
),
(
'''                            Release funds''',
'''                            {t['ap.release']}'''
),
(
'''                        <Badge tone="success">paid out</Badge>''',
'''                        <Badge tone="success">{t['ap.paidOut']}</Badge>'''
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
