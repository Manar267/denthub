import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { selectCaseAction } from '@/lib/actions/student';
import { Badge, Banner, Card, CardTitle, Meta, PageHeader, ProgressBar, StatusBadge, label } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { appointmentReason, caseDescription, caseSymptoms, caseTitle, fmtDate, localText, sectionCode, sectionName } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

function genderLabel(value: string | null | undefined, t: Record<string, string>): string {
  if (value === 'MALE') return t['prof.male'];
  if (value === 'FEMALE') return t['prof.female'];
  return '—';
}

export default async function CaseDetailPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { error?: string; ok?: string };
}) {
  const user = await requireRole('STUDENT');
  const profile = user.studentProfile;
  const { t } = getI18n();

  const record = await prisma.patientCase.findUnique({
    where: { id: params.id },
    include: {
      section: true,
      patient: { include: { patientProfile: true } },
      appointment: { include: { slot: true } },
      assignment: { include: { student: true } },
      plan: { include: { sessions: { orderBy: { sessionNumber: 'asc' } } } }
    }
  });

  if (!record) notFound();

  const medical = record.patient.patientProfile;
  const mine = record.assignment?.studentId === user.id;
  const taken = Boolean(record.assignment) && !mine;
  const age = medical?.dateOfBirth
    ? Math.floor((Date.now() - medical.dateOfBirth.getTime()) / (365.25 * 86400000))
    : null;
  const trialDays = profile?.trialEndsAt
    ? Math.max(0, Math.ceil((profile.trialEndsAt.getTime() - Date.now()) / 86400000))
    : 0;
  const subscriptionOk = profile?.subscriptionStatus === 'ACTIVE' || trialDays > 0;

  return (
    <>
      <PageHeader
        eyebrow={`${sectionCode(record.section)} · ${t['scd.caseLabel']} ${record.id.slice(-6).toUpperCase()}`}
        title={caseTitle(record)}
        subtitle={`${t['scd.opened']} ${fmtDate(record.createdAt)} · ${sectionName(record.section)}`}
        actions={<Link href="/student/cases" className="pill-line">{t['scd.back']}</Link>}
      />

      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}
      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardTitle
              title={t['scd.summary']}
              action={
                <div className="flex gap-1.5">
                  <Badge tone={record.urgency === 'HIGH' ? 'danger' : record.urgency === 'MEDIUM' ? 'warn' : 'neutral'}>
                    {t['sc.priority'].replace('{level}', label(record.urgency))}
                  </Badge>
                  <StatusBadge status={record.status} />
                </div>
              }
            />
            <p className="text-[14px] leading-relaxed text-ink/70">{caseDescription(record)}</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-tint/70 px-4 py-3">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['scd.symptoms']}</p>
                <p className="mt-1 text-[12.5px] leading-snug text-ink">{caseSymptoms(record)}</p>
              </div>
              <div className="rounded-2xl bg-tint/70 px-4 py-3">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['scd.images']}</p>
                <p className="mt-1 text-[12.5px] leading-snug text-ink">
                  {t['scd.imagesCount'].replace('{n}', String(record.imageCount))}
                </p>
              </div>
              <div className="rounded-2xl bg-tint/70 px-4 py-3">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['sc.section']}</p>
                <p className="mt-1 text-[12.5px] leading-snug text-ink">{sectionName(record.section)}</p>
              </div>
            </div>

            {record.appointment ? (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line px-4 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tint text-action">
                  <Icon name="calendar" size={15} />
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold text-ink">
                    {t['scd.linkedAppt']} · <span dir="ltr">{fmtDate(record.appointment.slot.startsAt)}</span>
                  </p>
                  <p className="text-[11.5px] text-ink/45">{appointmentReason(record.appointment, t['scd.consultation'])}</p>
                </div>
              </div>
            ) : null}
          </Card>

          <Card>
            <CardTitle title={t['scd.medTitle']} hint={t['scd.medHint']} />
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:grid-cols-3">
              <Meta label={t['scd.age']} value={age ?? '—'} />
              <Meta label={t['scd.gender']} value={genderLabel(medical?.gender, t)} />
              <Meta label={t['scd.blood']} value={medical?.bloodType ?? '—'} />
              <Meta label={t['scd.chronic']} value={localText(medical?.chronicDiseases, medical?.chronicDiseasesAr, t['scd.none'])} />
              <Meta label={t['scd.meds']} value={localText(medical?.medications, medical?.medicationsAr, t['scd.none'])} />
              <Meta label={t['scd.allergies']} value={localText(medical?.allergies, medical?.allergiesAr, t['scd.none'])} />
            </dl>
            <div className="mt-4 rounded-2xl bg-tint/60 px-4 py-3">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['scd.concern']}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink/70">{localText(medical?.dentalConcerns, medical?.dentalConcernsAr)}</p>
            </div>
          </Card>

          {record.plan ? (
            <Card>
              <CardTitle title={t['scd.plan']} action={<StatusBadge status={record.plan.status} />} />
              <p className="text-[13.5px] leading-relaxed text-ink/70">{record.plan.summary}</p>
              <div className="mt-4 flex items-center gap-3">
                <ProgressBar
                  value={record.plan.sessions.filter((s) => s.status === 'COMPLETED').length}
                  total={record.plan.expectedSessions}
                  className="flex-1"
                />
                <span className="text-[12px] font-semibold text-ink/55">
                  {record.plan.sessions.filter((s) => s.status === 'COMPLETED').length}/{record.plan.expectedSessions}
                </span>
              </div>
            </Card>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="rounded-xl3 bg-tint p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">{t['scd.decision']}</p>
            {mine ? (
              <>
                <p className="mt-3 text-[16px] font-bold text-ink">{t['scd.mineTitle']}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink/60">{t['scd.mineBody']}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href={`/student/sessions?case=${record.id}`} className="pill-primary">{t['scd.logSession']}</Link>
                  <Link href="/student/assignments" className="pill bg-white text-actionDeep">{t['scd.myAssignments']}</Link>
                </div>
              </>
            ) : taken ? (
              <>
                <p className="mt-3 text-[16px] font-bold text-ink">{t['scd.takenTitle']}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink/60">
                  {t['scd.takenPre']} {record.assignment?.student.fullName}{' '}
                  <span dir="ltr">{record.assignment ? fmtDate(record.assignment.assignedAt) : ''}</span>{' '}
                  {t['scd.takenPost']}
                </p>
                <Link href="/student/cases" className="pill mt-4 bg-white text-actionDeep">{t['scd.browseOthers']}</Link>
              </>
            ) : record.status !== 'OPEN' ? (
              <>
                <p className="mt-3 text-[16px] font-bold text-ink">{t['scd.notOpenTitle']}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink/60">
                  {t['scd.notOpenBody'].replace('{status}', label(record.status))}
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 text-[16px] font-bold text-ink">{t['scd.selectTitle']}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink/60">{t['scd.selectBody']}</p>
                <form action={selectCaseAction} className="mt-4">
                  <input type="hidden" name="caseId" value={record.id} />
                  <ToothButton size="md" disabled={!subscriptionOk}>
                    {t['scd.selectBtn']}
                  </ToothButton>
                </form>
                {!subscriptionOk ? (
                  <p className="mt-3 text-[11.5px] font-semibold text-[#9B3A46]">
                    {t['scd.trialExpired']}
                  </p>
                ) : null}
              </>
            )}
          </div>

          <Card>
            <CardTitle title={t['scd.patientCard']} />
            <dl className="space-y-3 text-[12.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['scd.name']}</dt>
                <dd className="font-semibold text-ink">{record.patient.fullName}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['scd.identity']}</dt>
                <dd>
                  {medical?.verificationStatus === 'VERIFIED' ? (
                    <Badge tone="success">{t['status.VERIFIED']}</Badge>
                  ) : (
                    <Badge tone="warn">{t['status.PENDING']}</Badge>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['scd.contact']}</dt>
                <dd className="font-semibold text-ink">{record.patient.phone ?? '—'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">{t['scd.emergency']}</dt>
                <dd className="font-semibold text-ink">{medical?.emergencyContact ?? '—'}</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-snug text-ink/40">
              <Icon name="bell" size={11} />
              {t['scd.accessNote']}
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
