import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { selectCaseAction } from '@/lib/actions/student';
import { Badge, Banner, Card, CardTitle, Meta, PageHeader, ProgressBar, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { caseDescription, caseTitle, fmtDate, sectionCode, sectionName } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function CaseDetailPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { error?: string; ok?: string };
}) {
  const user = await requireRole('STUDENT');
  const profile = user.studentProfile;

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
        eyebrow={`${sectionCode(record.section)} · case ${record.id.slice(-6).toUpperCase()}`}
        title={caseTitle(record)}
        subtitle={`Opened ${fmtDate(record.createdAt)} · ${sectionName(record.section)}`}
        actions={<Link href="/student/cases" className="pill-line">Back to cases</Link>}
      />

      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}
      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardTitle
              title="Case summary"
              action={
                <div className="flex gap-1.5">
                  <Badge tone={record.urgency === 'HIGH' ? 'danger' : record.urgency === 'MEDIUM' ? 'warn' : 'neutral'}>
                    {record.urgency.toLowerCase()} urgency
                  </Badge>
                  <StatusBadge status={record.status} />
                </div>
              }
            />
            <p className="text-[14px] leading-relaxed text-ink/70">{caseDescription(record)}</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-tint/70 px-4 py-3">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">Reported symptoms</p>
                <p className="mt-1 text-[12.5px] leading-snug text-ink">{record.symptoms ?? '—'}</p>
              </div>
              <div className="rounded-2xl bg-tint/70 px-4 py-3">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">Dental images</p>
                <p className="mt-1 text-[12.5px] leading-snug text-ink">
                  {record.imageCount} attached {record.imageCount === 1 ? 'image' : 'images'}
                </p>
              </div>
              <div className="rounded-2xl bg-tint/70 px-4 py-3">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">Section</p>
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
                    Linked appointment · {fmtDate(record.appointment.slot.startsAt)}
                  </p>
                  <p className="text-[11.5px] text-ink/45">{record.appointment.reason ?? 'Consultation'}</p>
                </div>
              </div>
            ) : null}
          </Card>

          <Card>
            <CardTitle title="Authorized medical information" hint="Shared with you because this case is in your section." />
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:grid-cols-3">
              <Meta label="Age" value={age ?? '—'} />
              <Meta label="Gender" value={medical?.gender ?? '—'} />
              <Meta label="Blood type" value={medical?.bloodType ?? '—'} />
              <Meta label="Chronic diseases" value={medical?.chronicDiseases ?? 'None reported'} />
              <Meta label="Medications" value={medical?.medications ?? 'None reported'} />
              <Meta label="Allergies" value={medical?.allergies ?? 'None reported'} />
            </dl>
            <div className="mt-4 rounded-2xl bg-tint/60 px-4 py-3">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/40">Patient concern</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink/70">{medical?.dentalConcerns ?? '—'}</p>
            </div>
          </Card>

          {record.plan ? (
            <Card>
              <CardTitle title="Treatment plan" action={<StatusBadge status={record.plan.status} />} />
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
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">Case decision</p>
            {mine ? (
              <>
                <p className="mt-3 text-[16px] font-bold text-ink">This case is yours</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink/60">
                  Build the treatment plan, then log each session as it happens.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href={`/student/sessions?case=${record.id}`} className="pill-primary">Log a session</Link>
                  <Link href="/student/assignments" className="pill bg-white text-actionDeep">My assignments</Link>
                </div>
              </>
            ) : taken ? (
              <>
                <p className="mt-3 text-[16px] font-bold text-ink">Already assigned</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink/60">
                  {record.assignment?.student.fullName} selected this case on{' '}
                  {record.assignment ? fmtDate(record.assignment.assignedAt) : ''}. It is no longer available.
                </p>
                <Link href="/student/cases" className="pill mt-4 bg-white text-actionDeep">Browse other cases</Link>
              </>
            ) : record.status !== 'OPEN' ? (
              <>
                <p className="mt-3 text-[16px] font-bold text-ink">Not open for selection</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink/60">
                  This case is {record.status.toLowerCase().replace('_', ' ')} and cannot be selected.
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 text-[16px] font-bold text-ink">Select this case</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink/60">
                  You become the student responsible for this patient. The clinic and the patient are notified
                  immediately, and the case disappears from the browsing list.
                </p>
                <form action={selectCaseAction} className="mt-4">
                  <input type="hidden" name="caseId" value={record.id} />
                  <ToothButton size="md" disabled={!subscriptionOk}>
                    Select case
                  </ToothButton>
                </form>
                {!subscriptionOk ? (
                  <p className="mt-3 text-[11.5px] font-semibold text-[#9B3A46]">
                    Your free trial has expired, so selection is blocked (LF-21.3).
                  </p>
                ) : null}
              </>
            )}
          </div>

          <Card>
            <CardTitle title="Patient" />
            <dl className="space-y-3 text-[12.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">Name</dt>
                <dd className="font-semibold text-ink">{record.patient.fullName}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">Identity</dt>
                <dd>
                  {medical?.verificationStatus === 'VERIFIED' ? (
                    <Badge tone="success">verified</Badge>
                  ) : (
                    <Badge tone="warn">pending</Badge>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">Contact</dt>
                <dd className="font-semibold text-ink">{record.patient.phone ?? '—'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink/50">Emergency</dt>
                <dd className="font-semibold text-ink">{medical?.emergencyContact ?? '—'}</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-snug text-ink/40">
              <Icon name="bell" size={11} />
              Access to this record is limited to the assigned student and the clinic administrator.
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
