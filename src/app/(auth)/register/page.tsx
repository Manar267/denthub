import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { registerAction } from '@/lib/actions/auth';
import { getCurrentUser, homeFor } from '@/lib/auth';
import ToothButton from '@/components/ToothButton';
import { ToothIcon } from '@/components/ToothIcon';
import Icon from '@/components/Icon';

export const dynamic = 'force-dynamic';

export default async function RegisterPage({
  searchParams
}: {
  searchParams: { role?: string; error?: string; fullName?: string; email?: string };
}) {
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
        <Link href="/login" className="text-[13px] font-semibold text-ink/55 hover:text-action">
          Already registered? Sign in
        </Link>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_.85fr]">
        <div className="mx-auto w-full max-w-[560px]">
          <h1 className="text-[32px] font-bold leading-tight tracking-[-0.03em] text-ink">Create your account</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-ink/55">
            Two account types register here. Administrators are created by the faculty, not through this form.
          </p>

          <div className="mt-6 inline-flex rounded-full bg-tint p-1">
            <Link
              href="/register?role=PATIENT"
              className={`rounded-full px-5 py-2 text-[13px] font-semibold transition ${
                role === 'PATIENT' ? 'bg-white text-actionDeep shadow-softer' : 'text-ink/55'
              }`}
            >
              I am a patient
            </Link>
            <Link
              href="/register?role=STUDENT"
              className={`rounded-full px-5 py-2 text-[13px] font-semibold transition ${
                role === 'STUDENT' ? 'bg-white text-actionDeep shadow-softer' : 'text-ink/55'
              }`}
            >
              I am a dental student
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
                <label className="label" htmlFor="fullName">Full name</label>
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
                <label className="label" htmlFor="email">{role === 'STUDENT' ? 'University email' : 'Email'}</label>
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
                <label className="label" htmlFor="phone">Mobile number</label>
                <input id="phone" name="phone" className="input" placeholder="+20 1XX XXX XXXX" />
              </div>
              <div>
                <label className="label" htmlFor="password">Password</label>
                <input id="password" name="password" type="password" required minLength={8} className="input" placeholder="At least 8 characters" />
              </div>
              <div>
                <label className="label" htmlFor="confirm">Confirm password</label>
                <input id="confirm" name="confirm" type="password" required minLength={8} className="input" placeholder="Repeat the password" />
              </div>

              {role === 'PATIENT' ? (
                <>
                  <div>
                    <label className="label" htmlFor="nationalId">National ID</label>
                    <input id="nationalId" name="nationalId" className="input" placeholder="14 digits" inputMode="numeric" />
                  </div>
                  <div>
                    <label className="label" htmlFor="dateOfBirth">Date of birth</label>
                    <input id="dateOfBirth" name="dateOfBirth" type="date" className="input" />
                  </div>
                  <p className="sm:col-span-2 rounded-2xl bg-tint px-4 py-3 text-[12px] leading-relaxed text-ink/60">
                    Your identity stays <strong className="font-semibold text-ink">pending</strong> until an administrator
                    reviews your national ID. You can complete your medical profile while you wait, but booking opens
                    only after verification.
                  </p>
                </>
              ) : (
                <>
                  <div>
                    <label className="label" htmlFor="universityId">University ID</label>
                    <input id="universityId" name="universityId" required className="input" placeholder="20210XXX" inputMode="numeric" />
                  </div>
                  <div>
                    <label className="label" htmlFor="academicYear">Academic year</label>
                    <select id="academicYear" name="academicYear" className="select" defaultValue="Year 4">
                      <option>Year 3</option>
                      <option>Year 4</option>
                      <option>Year 5</option>
                      <option>Intern</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="sectionId">Clinical section</label>
                    <select id="sectionId" name="sectionId" required className="select">
                      <option value="">Choose the section you are rotating in</option>
                      {sections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.code})
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="sm:col-span-2 rounded-2xl bg-tint px-4 py-3 text-[12px] leading-relaxed text-ink/60">
                    A one-month free trial starts immediately. After it ends, an active subscription is required before
                    you can select patient cases.
                  </p>
                </>
              )}
            </div>

            <label className="flex items-start gap-2.5 pt-2 text-[12px] leading-relaxed text-ink/55">
              <input type="checkbox" required className="mt-0.5 h-4 w-4 rounded border-line text-action" />
              I accept the clinic data policy and the university&apos;s dental care consent terms.
            </label>

            <div className="flex items-center gap-5 pt-2">
              <ToothButton size="md">Create account</ToothButton>
              <Link href="/login" className="text-[13px] font-semibold text-ink/55 hover:text-action">
                I already have an account
              </Link>
            </div>
          </form>
        </div>

        <aside className="hidden lg:block">
          <div className="rounded-xl3 bg-tint p-7">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-actionDeep/70">
              {role === 'STUDENT' ? 'Student checklist' : 'Patient checklist'}
            </p>
            <h2 className="mt-3 text-[20px] font-bold leading-snug tracking-[-0.02em] text-ink">
              {role === 'STUDENT'
                ? 'What unlocks after registration'
                : 'What you can do on day one'}
            </h2>
            <ul className="mt-5 space-y-3">
              {(role === 'STUDENT'
                ? [
                    'Browse cases filtered by section and urgency',
                    'Select a case and build a treatment plan',
                    'Log sessions and submit clinical reports',
                    'Track your rating and monthly ranking'
                  ]
                : [
                    'Fill in your medical profile and dental concerns',
                    'Book a clinic slot in any active section',
                    'Follow every session on a treatment timeline',
                    'Review your student after a completed session'
                  ]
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
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-ink/40">Already have a demo account?</p>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-ink/60">
              Every seeded account uses the password <span className="rounded bg-tint px-1.5 py-0.5 font-mono text-[12px] text-actionDeep">denthub123</span>.
              Sign in as a patient, a dental student or the administrator to see all three portals.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
