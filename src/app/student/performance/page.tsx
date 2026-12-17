import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { updateStudentProfileAction } from '@/lib/actions/student';
import { Avatar, Badge, Banner, Card, CardTitle, Meta, PageHeader, ProgressBar, Stat } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { fmtDate, timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function PerformancePage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const user = await requireRole('STUDENT');
  const profile = user.studentProfile;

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
        eyebrow="Student performance"
        title="Ratings, reviews and profile"
        subtitle="Patients review you after each completed session. Your average and your completed sessions decide the monthly ranking."
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Average rating" value={avg ? avg.toFixed(1) : '—'} icon="star" hint={`${profile?.ratingCount ?? 0} reviews`} />
        <Stat label="Sessions completed" value={profile?.completedSessions ?? 0} icon="check" tone="success" />
        <Stat label="Cases completed" value={completedCases} icon="folder" tone="tint" />
        <Stat label="Monthly rank" value={rank ? `#${rank}` : '—'} icon="chart" hint={`of ${ranked.length} students`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardTitle title="Patient reviews" hint="Only verified, completed sessions can be reviewed, once each." />
            {reviews.length === 0 ? (
              <p className="text-[13px] text-ink/50">No review yet. Complete a session and your patient can rate it.</p>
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
                            {r.session.plan.case.title} · {timeAgo(r.createdAt)}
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
            <CardTitle title="Clinical experience" hint="Shown to patients on your public profile." />
            <form action={updateStudentProfileAction} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="academicYear">Academic year</label>
                  <select id="academicYear" name="academicYear" className="select" defaultValue={profile?.academicYear ?? 'Year 4'}>
                    {['Year 3', 'Year 4', 'Year 5', 'Intern'].map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">University ID</label>
                  <input className="input bg-tint/50" value={profile?.universityId ?? ''} readOnly />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="clinicalExperience">Clinical experience</label>
                <textarea
                  id="clinicalExperience"
                  name="clinicalExperience"
                  className="textarea"
                  defaultValue={profile?.clinicalExperience ?? ''}
                  placeholder="Rotations, procedures performed, supervised hours."
                />
              </div>
              <div>
                <label className="label" htmlFor="qualifications">Qualifications</label>
                <textarea
                  id="qualifications"
                  name="qualifications"
                  className="textarea min-h-[80px]"
                  defaultValue={profile?.qualifications ?? ''}
                  placeholder="Certificates, courses, memberships."
                />
              </div>
              <div className="border-t border-line pt-4">
                <ToothButton size="sm">Save profile</ToothButton>
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardTitle title="Rating breakdown" />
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
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Eligibility</p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink/60">
                A student needs at least one valid review to appear on the leaderboard.
              </p>
            </div>
          </Card>

          <Card>
            <CardTitle title="Monthly leaderboard" hint="Average rating, then completed sessions." />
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
                    <p className="text-[10.5px] text-ink/40">{s.section?.code ?? '—'}</p>
                  </div>
                  <span className="text-[12px] font-bold text-ink">{s.avg ? s.avg.toFixed(1) : '—'}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle title="Subscription" />
            <dl className="space-y-3 text-[12.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">Status</dt>
                <dd><Badge tone={profile?.subscriptionStatus === 'ACTIVE' ? 'success' : 'info'}>{profile?.subscriptionStatus?.toLowerCase()}</Badge></dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">Trial ends</dt>
                <dd className="font-semibold text-ink">{profile?.trialEndsAt ? fmtDate(profile.trialEndsAt) : '—'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">Paid until</dt>
                <dd className="font-semibold text-ink">
                  {profile?.subscriptionEndsAt ? fmtDate(profile.subscriptionEndsAt) : 'not subscribed'}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
