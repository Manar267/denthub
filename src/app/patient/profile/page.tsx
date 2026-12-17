import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { updateMedicalProfileAction } from '@/lib/actions/patient';
import { Banner, Badge, Card, CardTitle, Meta, PageHeader, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { fmtDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function MedicalProfilePage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const user = await requireRole('PATIENT');
  const profile = user.patientProfile;

  const identityHistory = await prisma.notification.findMany({
    where: { userId: user.id, title: { contains: 'Identity' } },
    orderBy: { createdAt: 'desc' },
    take: 1
  });

  const maskedId = profile?.nationalId
    ? `${profile.nationalId.slice(0, 4)} •••••• ${profile.nationalId.slice(-4)}`
    : '—';

  return (
    <>
      <PageHeader
        eyebrow="Medical profile"
        title="Your health record"
        subtitle="This information is shared only with the student assigned to your case and the clinic administrator."
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-5">
          <Card>
            <CardTitle title="Account" action={profile ? <StatusBadge status={profile.verificationStatus} /> : null} />
            <dl className="grid grid-cols-2 gap-4">
              <Meta label="Full name" value={user.fullName} />
              <Meta label="Patient ID" value={<span className="font-mono text-[12px]">{user.id.slice(-8).toUpperCase()}</span>} />
              <Meta label="Email" value={<span className="text-[12.5px]">{user.email}</span>} />
              <Meta label="Mobile" value={user.phone ?? '—'} />
              <Meta label="Date of birth" value={profile?.dateOfBirth ? fmtDate(profile.dateOfBirth) : '—'} />
              <Meta label="Gender" value={profile?.gender ?? '—'} />
              <Meta label="Blood type" value={profile?.bloodType ?? '—'} />
              <Meta label="Registered" value={fmtDate(user.createdAt)} />
            </dl>
          </Card>

          <div className="rounded-xl2 bg-tint p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">Identity verification</p>
              {profile ? <StatusBadge status={profile.verificationStatus} /> : null}
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-ink/65">
              {profile?.verificationStatus === 'VERIFIED'
                ? `Your national ID was reviewed by the clinic on ${fmtDate(profile.verifiedAt)}. You can book appointments and open cases.`
                : profile?.verificationStatus === 'REJECTED'
                  ? `Your evidence was rejected. ${profile.identityNote ?? 'Contact the clinic to re-submit.'}`
                  : 'Your national ID is queued for administrator review. Booking opens after approval.'}
            </p>
            <dl className="mt-4 space-y-2 border-t border-white/70 pt-3 text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-ink/50">Document</dt>
                <dd className="font-semibold text-ink">{profile?.identityDocType ?? 'National ID'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink/50">Number</dt>
                <dd className="font-mono text-[12px] font-semibold text-ink">{maskedId}</dd>
              </div>
              {identityHistory[0] ? (
                <div className="flex justify-between">
                  <dt className="text-ink/50">Last update</dt>
                  <dd className="font-semibold text-ink">{fmtDate(identityHistory[0].createdAt)}</dd>
                </div>
              ) : null}
            </dl>
            <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug text-ink/45">
              <Icon name="bell" size={11} />
              Only an administrator can change this status. Every decision is written to the audit log.
            </p>
          </div>

          <div className="rounded-xl2 border border-line bg-white p-5 shadow-softer">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-ink/40">Dental images</p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink/60">
              {profile?.identityNote
                ? profile.identityNote
                : 'Photographs and X-rays attached to your cases are visible to the student treating you.'}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Badge tone="neutral">Panoramic X-ray</Badge>
              <Badge tone="neutral">Intra-oral photos</Badge>
            </div>
          </div>
        </div>

        <Card>
          <CardTitle
            title="Medical information"
            hint="Keep this current: the student reads it before every session."
          />
          <form action={updateMedicalProfileAction} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="bloodType">Blood type</label>
                <select id="bloodType" name="bloodType" className="select" defaultValue={profile?.bloodType ?? ''}>
                  <option value="">Not sure</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="emergencyContact">Emergency contact</label>
                <input id="emergencyContact" name="emergencyContact" className="input" defaultValue={profile?.emergencyContact ?? ''} placeholder="+20 1XX XXX XXXX" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="address">Home address</label>
                <input id="address" name="address" className="input" defaultValue={profile?.address ?? ''} placeholder="Street, district, city" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="chronicDiseases">Chronic diseases and conditions</label>
                <textarea id="chronicDiseases" name="chronicDiseases" className="textarea" defaultValue={profile?.chronicDiseases ?? ''} placeholder="Diabetes, hypertension, asthma… write “none” if you have no chronic condition." />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="medications">Current medications</label>
                <textarea id="medications" name="medications" className="textarea" defaultValue={profile?.medications ?? ''} placeholder="Medicine, dose and how often you take it." />
              </div>
              <div>
                <label className="label" htmlFor="allergies">Allergies</label>
                <textarea id="allergies" name="allergies" className="textarea min-h-[92px]" defaultValue={profile?.allergies ?? ''} placeholder="Penicillin, latex, aspirin…" />
              </div>
              <div>
                <label className="label" htmlFor="symptoms">Current symptoms</label>
                <textarea id="symptoms" name="symptoms" className="textarea min-h-[92px]" defaultValue={profile?.symptoms ?? ''} placeholder="Pain, swelling, bleeding, sensitivity." />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="dentalConcerns">Dental concerns</label>
                <textarea id="dentalConcerns" name="dentalConcerns" className="textarea" defaultValue={profile?.dentalConcerns ?? ''} placeholder="What would you like the clinic to look at?" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
              <ToothButton size="sm">Save profile</ToothButton>
              <p className="text-[11.5px] text-ink/45">Saving records the change in the audit log with the time and your account.</p>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
