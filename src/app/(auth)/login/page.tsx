import Link from 'next/link';
import { redirect } from 'next/navigation';
import { loginAction } from '@/lib/actions/auth';
import { getCurrentUser, homeFor } from '@/lib/auth';
import ToothButton from '@/components/ToothButton';
import { ToothIcon } from '@/components/ToothIcon';
import Icon from '@/components/Icon';
import LanguageSwitch from '@/components/LanguageSwitch';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

const DEMO = [
  { role: 'Patient', email: 'youssef.tarek@gmail.com', note: 'in treatment · plan active' },
  { role: 'Dental student', email: 'yara.hossam@aiu.edu.eg', note: 'active case · trial' },
  { role: 'Administrator', email: 'admin@denthub.eg', note: 'full clinic access' }
];

export default async function LoginPage({
  searchParams
}: {
  searchParams: { error?: string; next?: string };
}) {
  const { locale, t } = getI18n();
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));

  return (
    <div className="mx-auto grid min-h-screen w-full max-w-[1180px] items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_.9fr]">
      <div className="mx-auto w-full max-w-[440px]">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tint text-action shadow-softer">
            <ToothIcon size={19} />
          </span>
          <span className="text-[19px] font-bold tracking-[-0.03em] text-ink">DentHub</span>
        </Link>

        <div className="mb-4 flex justify-end">
          <LanguageSwitch locale={locale} label={t['app.language']} />
        </div>
        <h1 className="text-[32px] font-bold leading-tight tracking-[-0.03em] text-ink">{t['auth.login.title']}</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-ink/55">
          {t['auth.login.subtitle']}
        </p>

        {searchParams.error ? (
          <div className="mt-6 rounded-2xl bg-[#FBE3E6] px-4 py-3 text-[13px] font-semibold text-[#9B3A46]">
            {searchParams.error}
          </div>
        ) : null}

        <form action={loginAction} className="mt-7 space-y-4">
          <input type="hidden" name="next" value={searchParams.next ?? ''} />
          <div>
            <label className="label" htmlFor="email">{t['auth.login.email']}</label>
            <input id="email" name="email" type="email" required className="input" placeholder="you@example.com" autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="password">{t['auth.login.password']}</label>
            <input id="password" name="password" type="password" required className="input" placeholder="••••••••" autoComplete="current-password" />
          </div>
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-[12.5px] text-ink/55">
              <input type="checkbox" name="remember" defaultChecked className="h-4 w-4 rounded border-line text-action" />
              {t['auth.login.remember']}
            </label>
            <span className="text-[12.5px] font-semibold text-action">{t['auth.login.forgot']}</span>
          </div>
          <div className="flex items-center gap-4 pt-3">
            <ToothButton size="md">{t['auth.login.submit']}</ToothButton>
            <Link href="/register" className="text-[13px] font-semibold text-ink/55 hover:text-action">
              {t['auth.login.noAccount']}
            </Link>
          </div>
        </form>
      </div>

      <div className="relative hidden overflow-hidden rounded-xl3 bg-tint p-8 shadow-soft lg:block">
        <div className="absolute -right-12 -top-12 opacity-[0.13]">
          <ToothIcon size={240} fill="#2E7BD6" />
        </div>
        <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-actionDeep/70">{t['auth.login.demoTitle']}</p>
        <h2 className="mt-3 text-[22px] font-bold leading-snug tracking-[-0.02em] text-ink">
          {t['auth.login.demoPassword']}
          <span className="ml-1 rounded-lg bg-white px-2 py-0.5 font-mono text-[15px] text-actionDeep">denthub123</span>
        </h2>
        <div className="mt-6 space-y-2.5">
          {DEMO.map((d) => (
            <div key={d.role} className="rounded-2xl bg-white/90 px-4 py-3 shadow-softer">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-ink/45">{d.role}</p>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-successInk">
                  <Icon name="check" size={11} /> {t['auth.login.ready']}
                </span>
              </div>
              <p className="mt-1 text-[13.5px] font-semibold text-ink">{d.email}</p>
              <p className="text-[11.5px] text-ink/45">{d.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-[12px] leading-relaxed text-ink/50">
          {t['auth.login.sessionNote']}
        </p>
      </div>
    </div>
  );
}
