import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { updateStudentProfileAction } from '@/lib/actions/student';
import { Avatar, Badge, Banner, Card, CardTitle, Meta, PageHeader, ProgressBar, Stat, label } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { academicYear, caseTitle, fmtDate, localText, sectionCode, timeAgo } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function PerformancePage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const user = await requireRole('STUDENT');
  const profile = user.studentProfile;
  const { t } = getI18n();

  const [reviews, allStudents, assignments] = await Promise.all([
    prisma.review.findMany({
      where: { studentId: user.id },
      include: { patient: true, session: { include: { plan: { include: { case: true } } } } },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.studentProfile.findMany({ include: { user: true, section: true } }),
    prisma.caseAssignment.findMany({ where: { studentId: user.id }, include: { case: true } })
  ]);

  const ranked = allStudents
    .map((s) => ({
      ...s,
      avg: s.ratingCount ? s.ratingSum / s.ratingCount : 0
    }))
    .sort((a, b) => b.avg - a.avg || b.completedSessions - a.completedSessions);

  const rank = ranked.findIndex((s) => s.userId === user.id) + 1;
  const avg = profile && profile.ratingCount ? profile.ratingSum / profile.ratingCount : 0;
  const completedCases = assignments.filter((a) => a.status === 'COMPLETED').length;
  const distribution = [5, 4, 3, 2, 1].map((r) => ({
    rating: r,
    count: reviews.filter((rv) => rv.rating === r).length
  }));

  return (
    <>
      <PageHeader
        eyebrow={t['sp.eyebrow']}
        title={t['sp.title']}
        subtitle={t['sp.subtitle']}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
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
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardTitle title={t['sp.reviewsTitle']} hint={t['sp.reviewsHint']} />
            {reviews.length === 0 ? (
              <p className="text-[13px] text-ink/50">{t['sp.noReviews']}</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-line px-4 py-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={r.patient.fullName} size={30} />
                        <div>
                          <p className="text-[12.5px] font-semibold text-ink">{r.patient.fullName}</p>
                          <p className="text-[10.5px] text-ink/40">
                            {caseTitle(r.session.plan.case)} · {timeAgo(r.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span className="flex items-center gap-1 rounded-full bg-[#FFF6E5] px-2.5 py-1 text-[11.5px] font-bold text-[#8A5A12]">
                        <Icon name="star" size={11} /> {r.rating}.0
                      </span>
                    </div>
                    {r.comment ? (
                      <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink/65">“{r.comment}”</p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardTitle title={t['sp.experienceTitle']} hint={t['sp.experienceHint']} />
            <form action={updateStudentProfileAction} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="academicYear">{t['sp.academicYear']}</label>
                  <select id="academicYear" name="academicYear" className="select" defaultValue={profile?.academicYear ?? 'Year 4'}>
                    {['Year 3', 'Year 4', 'Year 5', 'Intern'].map((y) => (
                      <option key={y} value={y}>{academicYear(y)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">{t['sp.uniId']}</label>
                  <input className="input bg-tint/50" value={profile?.universityId ?? ''} readOnly />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="clinicalExperience">{t['sp.experience']}</label>
                <textarea
                  id="clinicalExperience"
                  name="clinicalExperience"
                  className="textarea"
                  defaultValue={localText(profile?.clinicalExperience, profile?.clinicalExperienceAr, '')}
                  placeholder={t['sp.experiencePh']}
                />
              </div>
              <div>
                <label className="label" htmlFor="qualifications">{t['sp.qualifications']}</label>
                <textarea
                  id="qualifications"
                  name="qualifications"
                  className="textarea min-h-[80px]"
                  defaultValue={localText(profile?.qualifications, profile?.qualificationsAr, '')}
                  placeholder={t['sp.qualificationsPh']}
                />
              </div>
              <div className="border-t border-line pt-4">
                <ToothButton size="sm">{t['sp.save']}</ToothButton>
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardTitle title={t['sp.breakdown']} />
            <div className="space-y-2.5">
              {distribution.map((d) => (
                <div key={d.rating} className="flex items-center gap-3">
                  <span className="w-8 text-[12px] font-semibold text-ink/50">{d.rating} ★</span>
                  <ProgressBar value={d.count} total={Math.max(1, reviews.length)} className="flex-1" />
                  <span className="w-6 text-right text-[11.5px] text-ink/45">{d.count}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl bg-tint/70 px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['sp.eligibility']}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink/60">{t['sp.eligibilityBody']}</p>
            </div>
          </Card>

          <Card>
            <CardTitle title={t['sp.leaderboard']} hint={t['sp.leaderboardHint']} />
            <div className="space-y-2.5">
              {ranked.slice(0, 5).map((s, i) => (
                <div
                  key={s.id}
                  className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${
                    s.userId === user.id ? 'bg-tint' : 'bg-white'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                      i === 0 ? 'bg-action text-white' : 'bg-tint text-actionDeep'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <Avatar name={s.user.fullName} size={28} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-ink">{s.user.fullName}</p>
                    <p className="text-[10.5px] text-ink/40">{s.section ? sectionCode(s.section) : '—'}</p>
                  </div>
                  <span className="text-[12px] font-bold text-ink">{s.avg ? s.avg.toFixed(1) : '—'}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle title={t['sp.subscription']} />
            <dl className="space-y-3 text-[12.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['sp.status']}</dt>
                <dd>
                  <Badge tone={profile?.subscriptionStatus === 'ACTIVE' ? 'success' : 'info'}>
                    {label(profile?.subscriptionStatus ?? 'PENDING')}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['sp.trialEnds']}</dt>
                <dd className="font-semibold text-ink" dir="ltr">
                  {profile?.trialEndsAt ? fmtDate(profile.trialEndsAt) : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['sp.paidUntil']}</dt>
                <dd className="font-semibold text-ink" dir="ltr">
                  {profile?.subscriptionEndsAt ? fmtDate(profile.subscriptionEndsAt) : t['sp.notSubscribed']}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
