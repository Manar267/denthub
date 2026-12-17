import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { updateMedicalProfileAction } from '@/lib/actions/patient';
import { Banner, Badge, Card, CardTitle, Meta, PageHeader, StatusBadge } from '@/components/ui';
import Icon from '@/components/Icon';
import ToothButton from '@/components/ToothButton';
import { fmtDate, localText } from '@/lib/format';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function MedicalProfilePage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const user = await requireRole('PATIENT');
  const { t } = getI18n();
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
        eyebrow={t['prof.eyebrow']}
        title={t['prof.title']}
        subtitle={t['prof.subtitle']}
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-5">
          <Card>
            <CardTitle title={t['prof.account']} action={profile ? <StatusBadge status={profile.verificationStatus} /> : null} />
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Meta label={t['prof.fullName']} value={user.fullName} />
              <Meta label={t['prof.patientId']} value={<span className="font-mono text-[12px]">{user.id.slice(-8).toUpperCase()}</span>} />
              <Meta label={t['prof.email']} value={<span className="text-[12.5px]">{user.email}</span>} />
              <Meta label={t['prof.mobile']} value={user.phone ?? '—'} />
              <Meta label={t['prof.dob']} value={profile?.dateOfBirth ? fmtDate(profile.dateOfBirth) : '—'} />
              <Meta label={t['prof.gender']} value={profile?.gender === 'Male' ? t['prof.male'] : profile?.gender === 'Female' ? t['prof.female'] : '—'} />
              <Meta label={t['prof.blood']} value={profile?.bloodType ?? '—'} />
              <Meta label={t['prof.registered']} value={fmtDate(user.createdAt)} />
            </dl>
          </Card>

          <div className="rounded-xl2 bg-tint p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-actionDeep/70">{t['prof.identity']}</p>
              {profile ? <StatusBadge status={profile.verificationStatus} /> : null}
            </div>
            <div className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-ink/65">
              {profile?.verificationStatus === 'VERIFIED' ? (
                <>
                  <p>{t['prof.verifiedPre']}</p>
                  <p dir="ltr" className="text-start font-semibold text-ink">{fmtDate(profile.verifiedAt)}</p>
                  <p>{t['prof.verifiedPost']}</p>
                </>
              ) : profile?.verificationStatus === 'REJECTED' ? (
                <>
                  <p>{t['prof.rejectedPre']}</p>
                  <p>{profile.identityNote ?? t['prof.rejectedDefault']}</p>
                </>
              ) : (
                <p>{t['prof.pendingBody']}</p>
              )}
            </div>
            <dl className="mt-4 space-y-2 border-t border-white/70 pt-3 text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-ink/50">{t['prof.document']}</dt>
                <dd className="font-semibold text-ink">{profile?.identityDocType ? t['prof.nationalIdDoc'] : t['prof.nationalIdDoc']}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink/50">{t['prof.number']}</dt>
                <dd className="font-mono text-[12px] font-semibold text-ink">{maskedId}</dd>
              </div>
              {identityHistory[0] ? (
                <div className="flex justify-between">
                  <dt className="text-ink/50">{t['prof.lastUpdate']}</dt>
                  <dd className="font-semibold text-ink">{fmtDate(identityHistory[0].createdAt)}</dd>
                </div>
              ) : null}
            </dl>
            <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug text-ink/45">
              <Icon name="bell" size={11} />
              {t['prof.identityNote']}
            </p>
          </div>

          <div className="rounded-xl2 border border-line bg-white p-5 shadow-softer">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{t['prof.images']}</p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink/60">{t['prof.imagesBody']}</p>
            <div className="mt-3 flex items-center gap-2">
              <Badge tone="neutral">{t['prof.xray']}</Badge>
              <Badge tone="neutral">{t['prof.photos']}</Badge>
            </div>
          </div>
        </div>

        <Card>
          <CardTitle
            title={t['prof.medical']}
            hint={t['prof.medicalHint']}
          />
          <form action={updateMedicalProfileAction} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="bloodType">{t['prof.blood']}</label>
                <select id="bloodType" name="bloodType" className="select" defaultValue={profile?.bloodType ?? ''}>
                  <option value="">{t['prof.none']}</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="emergencyContact">{t['prof.emergency']}</label>
                <input id="emergencyContact" name="emergencyContact" dir="ltr" className="input text-start" defaultValue={profile?.emergencyContact ?? ''} placeholder="+20 1XX XXX XXXX" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="address">{t['prof.address']}</label>
                <input id="address" name="address" className="input" defaultValue={localText(profile?.address, profile?.addressAr, '')} placeholder="Street, district, city" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="chronicDiseases">{t['prof.chronic']}</label>
                <textarea id="chronicDiseases" name="chronicDiseases" className="textarea" defaultValue={localText(profile?.chronicDiseases, profile?.chronicDiseasesAr, '')} placeholder={t['prof.chronicPlaceholder']} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="medications">{t['prof.meds']}</label>
                <textarea id="medications" name="medications" className="textarea" defaultValue={localText(profile?.medications, profile?.medicationsAr, '')} placeholder={t['prof.medsPlaceholder']} />
              </div>
              <div>
                <label className="label" htmlFor="allergies">{t['prof.allergies']}</label>
                <textarea id="allergies" name="allergies" className="textarea min-h-[92px]" defaultValue={localText(profile?.allergies, profile?.allergiesAr, '')} placeholder={t['prof.allergiesPlaceholder']} />
              </div>
              <div>
                <label className="label" htmlFor="symptoms">{t['prof.symptoms']}</label>
                <textarea id="symptoms" name="symptoms" className="textarea min-h-[92px]" defaultValue={profile?.symptoms ?? ''} placeholder={t['prof.symptomsPlaceholder']} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="dentalConcerns">{t['prof.concerns']}</label>
                <textarea id="dentalConcerns" name="dentalConcerns" className="textarea" defaultValue={localText(profile?.dentalConcerns, profile?.dentalConcernsAr, '')} placeholder={t['prof.concernsPlaceholder']} />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
              <ToothButton size="sm">{t['prof.save']}</ToothButton>
              <p className="text-[11.5px] text-ink/45">{t['prof.saveNote']}</p>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
