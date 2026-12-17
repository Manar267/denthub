import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { registerAction } from '@/lib/actions/auth';
import { getCurrentUser, homeFor } from '@/lib/auth';
import ToothButton from '@/components/ToothButton';
import { ToothIcon } from '@/components/ToothIcon';
import Icon from '@/components/Icon';
import { academicYear, sectionCode, sectionName } from '@/lib/format';
import LanguageSwitch from '@/components/LanguageSwitch';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function RegisterPage({
  searchParams
}: {
  searchParams: { role?: string; error?: string; fullName?: string; email?: string };
}) {
  const { locale, t } = getI18n();
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));

  const role = searchParams.role === 'STUDENT' ? 'STUDENT' : 'PATIENT';
  const sections = await prisma.section.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });

  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 py-8 sm:px-8">
      <header className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tint text-action shadow-softer">
            <ToothIcon size={19} />
          </span>
          <span className="text-[19px] font-bold tracking-[-0.03em] text-ink">DentHub</span>
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSwitch locale={locale} label={t['app.language']} />
          <Link href="/login" className="text-[13px] font-semibold text-ink/55 hover:text-action">
            {t['auth.register.signInLink']}
          </Link>
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_.85fr]">
        <div className="mx-auto w-full max-w-[560px]">
          <h1 className="text-[32px] font-bold leading-tight tracking-[-0.03em] text-ink">{t['auth.register.title']}</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-ink/55">
            {t['auth.register.subtitle']}
          </p>

          <div className="mt-6 inline-flex rounded-full bg-tint p-1">
            <Link
              href="/register?role=PATIENT"
              className={`rounded-full px-5 py-2 text-[13px] font-semibold transition ${
                role === 'PATIENT' ? 'bg-white text-actionDeep shadow-softer' : 'text-ink/55'
              }`}
            >
              {t['auth.register.patientTab']}
            </Link>
            <Link
              href="/register?role=STUDENT"
              className={`rounded-full px-5 py-2 text-[13px] font-semibold transition ${
                role === 'STUDENT' ? 'bg-white text-actionDeep shadow-softer' : 'text-ink/55'
              }`}
            >
              {t['auth.register.studentTab']}
            </Link>
          </div>

          {searchParams.error ? (
            <div className="mt-6 rounded-2xl bg-[#FBE3E6] px-4 py-3 text-[13px] font-semibold text-[#9B3A46]">
              {searchParams.error}
            </div>
          ) : null}

          <form action={registerAction} className="mt-6 space-y-4">
            <input type="hidden" name="role" value={role} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="fullName">{t['auth.register.fullName']}</label>
                <input
                  id="fullName"
                  name="fullName"
                  required
                  className="input"
                  placeholder={role === 'STUDENT' ? 'Yara Hossam El-Sherif' : 'Nourhan Khaled El-Sayed'}
                  defaultValue={searchParams.fullName ?? ''}
                />
              </div>
              <div>
                <label className="label" htmlFor="email">{role === 'STUDENT' ? t['auth.register.uniEmail'] : t['auth.register.email']}</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="input"
                  placeholder={role === 'STUDENT' ? 'name@aiu.edu.eg' : 'you@example.com'}
                  defaultValue={searchParams.email ?? ''}
                />
              </div>
              <div>
                <label className="label" htmlFor="phone">{t['auth.register.phone']}</label>
                <input id="phone" name="phone" className="input" placeholder="+20 1XX XXX XXXX" />
              </div>
              <div>
                <label className="label" htmlFor="password">{t['auth.register.password']}</label>
                <input id="password" name="password" type="password" required minLength={8} className="input" placeholder="At least 8 characters" />
              </div>
              <div>
                <label className="label" htmlFor="confirm">{t['auth.register.confirm']}</label>
                <input id="confirm" name="confirm" type="password" required minLength={8} className="input" placeholder="Repeat the password" />
              </div>

              {role === 'PATIENT' ? (
                <>
                  <div>
                    <label className="label" htmlFor="nationalId">{t['auth.register.nationalId']}</label>
                    <input id="nationalId" name="nationalId" className="input" placeholder="14 digits" inputMode="numeric" />
                  </div>
                  <div>
                    <label className="label" htmlFor="dateOfBirth">{t['auth.register.dob']}</label>
                    <input id="dateOfBirth" name="dateOfBirth" type="date" className="input" />
                  </div>
                  <p className="sm:col-span-2 rounded-2xl bg-tint px-4 py-3 text-[12px] leading-relaxed text-ink/60">
                    {t['auth.register.patientNote']}
                  </p>
                </>
              ) : (
                <>
                  <div>
                    <label className="label" htmlFor="universityId">{t['auth.register.universityId']}</label>
                    <input id="universityId" name="universityId" required className="input" placeholder="20210XXX" inputMode="numeric" />
                  </div>
                  <div>
                    <label className="label" htmlFor="academicYear">{t['auth.register.year']}</label>
                    <select id="academicYear" name="academicYear" className="select" defaultValue="Year 4">
                      {['Year 3', 'Year 4', 'Year 5', 'Intern'].map((year) => (
                        <option key={year} value={year}>
                          {academicYear(year)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="sectionId">{t['auth.register.section']}</label>
                    <select id="sectionId" name="sectionId" required className="select">
                      <option value="">{t['auth.register.sectionPlaceholder']}</option>
                      {sections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {sectionName(s)} ({sectionCode(s)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="sm:col-span-2 rounded-2xl bg-tint px-4 py-3 text-[12px] leading-relaxed text-ink/60">
                    {t['auth.register.studentNote']}
                  </p>
                </>
              )}
            </div>

            <label className="flex items-start gap-2.5 pt-2 text-[12px] leading-relaxed text-ink/55">
              <input type="checkbox" required className="mt-0.5 h-4 w-4 rounded border-line text-action" />
              {t['auth.register.consent']}
            </label>

            <div className="flex items-center gap-5 pt-2">
              <ToothButton size="md">{t['auth.register.submit']}</ToothButton>
              <Link href="/login" className="text-[13px] font-semibold text-ink/55 hover:text-action">
                {t['auth.register.haveAccount']}
              </Link>
            </div>
          </form>
        </div>

        <aside className="hidden lg:block">
          <div className="rounded-xl3 bg-tint p-7">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-actionDeep/70">
              {role === 'STUDENT' ? t['auth.register.studentChecklist'] : t['auth.register.patientChecklist']}
            </p>
            <h2 className="mt-3 text-[20px] font-bold leading-snug tracking-[-0.02em] text-ink">
              {role === 'STUDENT'
                ? 'What unlocks after registration'
                : 'What you can do on day one'}
            </h2>
            <ul className="mt-5 space-y-3">
              {(role === 'STUDENT'
                ? [t['auth.register.s1'], t['auth.register.s2'], t['auth.register.s3'], t['auth.register.s4']]
                : [t['auth.register.p1'], t['auth.register.p2'], t['auth.register.p3'], t['auth.register.p4']]
              ).map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink/65">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-successInk shadow-softer">
                    <Icon name="check" size={11} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 rounded-xl3 border border-line bg-white p-6 shadow-softer">
            <div className="flex items-center gap-2">
              <span className="text-action">
                <ToothIcon size={14} />
              </span>
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-ink/40">{t['auth.register.demoTitle']}</p>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-ink/60">
              {t['auth.register.demoBody']} <span className="rounded bg-tint px-1.5 py-0.5 font-mono text-[12px] text-actionDeep">denthub123</span>.
              Sign in as a patient, a dental student or the administrator to see all three portals.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
