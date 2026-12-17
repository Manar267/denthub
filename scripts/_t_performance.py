import pathlib

p = pathlib.Path('src/app/student/performance/page.tsx')
t = p.read_text()

t = t.replace(
    "import { fmtDate, timeAgo } from '@/lib/format';",
    "import { academicYear, caseTitle, fmtDate, sectionCode, timeAgo } from '@/lib/format';\nimport { getI18n } from '@/lib/locale';"
)
t = t.replace(
    "  const user = await requireRole('STUDENT');\n  const profile = user.studentProfile;",
    "  const user = await requireRole('STUDENT');\n  const profile = user.studentProfile;\n  const { t } = getI18n();"
)

reps = [
(
'''        eyebrow="Student performance"
        title="Ratings, reviews and profile"
        subtitle="Patients review you after each completed session. Your average and your completed sessions decide the monthly ranking."''',
'''        eyebrow={t['sp.eyebrow']}
        title={t['sp.title']}
        subtitle={t['sp.subtitle']}'''
),
(
'''        <Stat label="Average rating" value={avg ? avg.toFixed(1) : '—'} icon="star" hint={`${profile?.ratingCount ?? 0} reviews`} />
        <Stat label="Sessions completed" value={profile?.completedSessions ?? 0} icon="check" tone="success" />
        <Stat label="Cases completed" value={completedCases} icon="folder" tone="tint" />
        <Stat label="Monthly rank" value={rank ? `#${rank}` : '—'} icon="chart" hint={`of ${ranked.length} students`} />''',
'''        <Stat
          label={t['sp.avgRating']}
          value={avg ? avg.toFixed(1) : '—'}
          icon="star"
          hint={t['sp.reviewsCount'].replace('{n}', String(profile?.ratingCount ?? 0))}
        />
        <Stat label={t['sp.sessionsDone']} value={profile?.completedSessions ?? 0} icon="check" tone="success" />
        <Stat label={t['sp.casesDone']} value={completedCases} icon="folder" tone="tint" />
        <Stat
          label={t['sp.rank']}
          value={rank ? `#${rank}` : '—'}
          icon="chart"
          hint={t['sp.ofStudents'].replace('{n}', String(ranked.length))}
        />'''
),
(
'''            <CardTitle title="Patient reviews" hint="Only verified, completed sessions can be reviewed, once each." />''',
'''            <CardTitle title={t['sp.reviewsTitle']} hint={t['sp.reviewsHint']} />'''
),
(
'''              <p className="text-[13px] text-ink/50">No review yet. Complete a session and your patient can rate it.</p>''',
'''              <p className="text-[13px] text-ink/50">{t['sp.noReviews']}</p>'''
),
(
'''                            {r.session.plan.case.title} · {timeAgo(r.createdAt)}''',
'''                            {caseTitle(r.session.plan.case)} · {timeAgo(r.createdAt)}'''
),
(
'''            <CardTitle title="Clinical experience" hint="Shown to patients on your public profile." />''',
'''            <CardTitle title={t['sp.experienceTitle']} hint={t['sp.experienceHint']} />'''
),
(
'''                  <label className="label" htmlFor="academicYear">Academic year</label>
                  <select id="academicYear" name="academicYear" className="select" defaultValue={profile?.academicYear ?? 'Year 4'}>
                    {['Year 3', 'Year 4', 'Year 5', 'Intern'].map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>''',
'''                  <label className="label" htmlFor="academicYear">{t['sp.academicYear']}</label>
                  <select id="academicYear" name="academicYear" className="select" defaultValue={profile?.academicYear ?? 'Year 4'}>
                    {['Year 3', 'Year 4', 'Year 5', 'Intern'].map((y) => (
                      <option key={y} value={y}>{academicYear(y)}</option>
                    ))}
                  </select>'''
),
(
'''                  <label className="label">University ID</label>''',
'''                  <label className="label">{t['sp.uniId']}</label>'''
),
(
'''                <label className="label" htmlFor="clinicalExperience">Clinical experience</label>''',
'''                <label className="label" htmlFor="clinicalExperience">{t['sp.experience']}</label>'''
),
(
'''                  placeholder="Rotations, procedures performed, supervised hours."''',
'''                  placeholder={t['sp.experiencePh']}'''
),
(
'''                <label className="label" htmlFor="qualifications">Qualifications</label>''',
'''                <label className="label" htmlFor="qualifications">{t['sp.qualifications']}</label>'''
),
(
'''                  placeholder="Certificates, courses, memberships."''',
'''                  placeholder={t['sp.qualificationsPh']}'''
),
(
'''                <ToothButton size="sm">Save profile</ToothButton>''',
'''                <ToothButton size="sm">{t['sp.save']}</ToothButton>'''
),
(
'''            <CardTitle title="Rating breakdown" />''',
'''            <CardTitle title={t['sp.breakdown']} />'''
),
(
'''              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Eligibility</p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink/60">
                A student needs at least one valid review to appear on the leaderboard.
              </p>''',
'''              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['sp.eligibility']}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink/60">{t['sp.eligibilityBody']}</p>'''
),
(
'''            <CardTitle title="Monthly leaderboard" hint="Average rating, then completed sessions." />''',
'''            <CardTitle title={t['sp.leaderboard']} hint={t['sp.leaderboardHint']} />'''
),
(
'''                    <p className="text-[10.5px] text-ink/40">{s.section?.code ?? '—'}</p>''',
'''                    <p className="text-[10.5px] text-ink/40">{s.section ? sectionCode(s.section) : '—'}</p>'''
),
(
'''            <CardTitle title="Subscription" />''',
'''            <CardTitle title={t['sp.subscription']} />'''
),
(
'''                <dt className="text-ink/50">Status</dt>
                <dd><Badge tone={profile?.subscriptionStatus === 'ACTIVE' ? 'success' : 'info'}>{profile?.subscriptionStatus?.toLowerCase()}</Badge></dd>''',
'''                <dt className="text-ink/50">{t['sp.status']}</dt>
                <dd>
                  <Badge tone={profile?.subscriptionStatus === 'ACTIVE' ? 'success' : 'info'}>
                    {label(profile?.subscriptionStatus ?? 'PENDING')}
                  </Badge>
                </dd>'''
),
(
'''                <dt className="text-ink/50">Trial ends</dt>
                <dd className="font-semibold text-ink">{profile?.trialEndsAt ? fmtDate(profile.trialEndsAt) : '—'}</dd>''',
'''                <dt className="text-ink/50">{t['sp.trialEnds']}</dt>
                <dd className="font-semibold text-ink" dir="ltr">
                  {profile?.trialEndsAt ? fmtDate(profile.trialEndsAt) : '—'}
                </dd>'''
),
(
'''                <dt className="text-ink/50">Paid until</dt>
                <dd className="font-semibold text-ink">
                  {profile?.subscriptionEndsAt ? fmtDate(profile.subscriptionEndsAt) : 'not subscribed'}
                </dd>''',
'''                <dt className="text-ink/50">{t['sp.paidUntil']}</dt>
                <dd className="font-semibold text-ink" dir="ltr">
                  {profile?.subscriptionEndsAt ? fmtDate(profile.subscriptionEndsAt) : t['sp.notSubscribed']}
                </dd>'''
),
("import { Avatar, Badge, Banner, Card, CardTitle, Meta, PageHeader, ProgressBar, Stat } from '@/components/ui';",
 "import { Avatar, Badge, Banner, Card, CardTitle, Meta, PageHeader, ProgressBar, Stat, label } from '@/components/ui';"),
]

missing = []
for a, b in reps:
    if a in t:
        t = t.replace(a, b, 1)
    else:
        missing.append(a.strip()[:70])

p.write_text(t)
print('missing:', missing)
