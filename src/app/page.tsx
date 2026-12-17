import Link from 'next/link';
import { prisma } from '@/lib/db';
import ToothButton from '@/components/ToothButton';
import { ToothIcon } from '@/components/ToothIcon';
import Icon from '@/components/Icon';
import { Avatar } from '@/components/ui';
import { fmtDate, fmtTime, sectionCode, sectionDescription, sectionName } from '@/lib/format';
import Tooth3DLazy from '@/components/Tooth3DLazy';
import LanguageSwitch from '@/components/LanguageSwitch';
import ToothNotes from '@/components/ToothNotes';
import { getI18n } from '@/lib/locale';

export const dynamic = 'force-dynamic';

const STEP_KEYS = [
  { n: '01', title: 'landing.step1.title', body: 'landing.step1.body' },
  { n: '02', title: 'landing.step2.title', body: 'landing.step2.body' },
  { n: '03', title: 'landing.step3.title', body: 'landing.step3.body' },
  { n: '04', title: 'landing.step4.title', body: 'landing.step4.body' }
];

export default async function LandingPage() {
  const { locale, t } = getI18n();

  const [patientCount, studentCount, caseCount, sessionCount, sections, students, upcoming] = await Promise.all([
    prisma.user.count({ where: { role: 'PATIENT' } }),
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.patientCase.count(),
    prisma.treatmentSession.count({ where: { status: 'COMPLETED' } }),
    prisma.section.findMany({
      include: { _count: { select: { slots: true, cases: true } } },
      orderBy: { name: 'asc' }
    }),
    prisma.studentProfile.findMany({
      where: { ratingCount: { gt: 0 } },
      include: { user: true, section: true },
      orderBy: [{ ratingSum: 'desc' }, { completedSessions: 'desc' }],
      take: 3
    }),
    prisma.slot.findMany({
      where: { status: 'OPEN', startsAt: { gt: new Date() } },
      include: { section: true },
      orderBy: { startsAt: 'asc' },
      take: 3
    })
  ]);

  const leaders = students
    .map((s) => ({ ...s, avg: s.ratingCount ? s.ratingSum / s.ratingCount : 0 }))
    .sort((a, b) => b.avg - a.avg || b.completedSessions - a.completedSessions);

  const roles = [
    { key: 'patient', title: t['landing.roles.patient'], body: t['landing.roles.patientBody'], icon: 'user', tone: 'bg-tint' },
    { key: 'student', title: t['landing.roles.student'], body: t['landing.roles.studentBody'], icon: 'clipboard', tone: 'bg-chip' },
    { key: 'admin', title: t['landing.roles.admin'], body: t['landing.roles.adminBody'], icon: 'layers', tone: 'bg-[#E7EEFB]' }
  ];

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-[1180px] items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tint text-action shadow-softer">
            <ToothIcon size={19} />
          </span>
          <span>
            <span className="block text-[19px] font-bold leading-none tracking-[-0.03em] text-ink">{t['app.name']}</span>
            <span className="mt-1 block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink/40">
              {t['app.tagline']}
            </span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-[13.5px] font-semibold text-ink/60 md:flex">
          <a href="#roles" className="hover:text-ink">{t['landing.nav.roles']}</a>
          <a href="#how" className="hover:text-ink">{t['landing.nav.how']}</a>
          <a href="#sections" className="hover:text-ink">{t['landing.nav.sections']}</a>
          <a href="#leaders" className="hover:text-ink">{t['landing.nav.leaders']}</a>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitch locale={locale} label={t['app.language']} />
          <Link href="/login" className="pill-line hidden sm:inline-flex">{t['landing.signIn']}</Link>
          <Link href="/register" className="pill-primary">{t['landing.createAccount']}</Link>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-[1180px] items-center gap-12 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-8 lg:pb-24 lg:pt-14">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-tint px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-action">
            <ToothIcon size={11} />
            {t['landing.eyebrow']}
          </span>
          <h1 className="mt-6 text-[40px] font-bold leading-[1.12] tracking-[-0.035em] text-ink sm:text-[50px]">
            {t['landing.heroA']} <span className="text-action">{t['landing.heroAccent']}</span> {t['landing.heroB']}
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink/60">{t['landing.heroBody']}</p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <ToothButton href="/register" size="lg">{t['landing.ctaPrimary']}</ToothButton>
            <Link href="/login" className="pill-line px-6 py-3 text-[14px]">{t['landing.ctaSecondary']}</Link>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4">
            {[
              { k: t['landing.stat.patients'], v: patientCount },
              { k: t['landing.stat.students'], v: studentCount },
              { k: t['landing.stat.cases'], v: caseCount },
              { k: t['landing.stat.sessions'], v: sessionCount }
            ].map((s) => (
              <div key={s.k}>
                <dd className="text-[26px] font-bold leading-none tracking-[-0.03em] text-ink">{s.v}</dd>
                <dt className="mt-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-ink/45">{s.k}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="absolute -left-6 -top-6 hidden h-24 w-24 rounded-full bg-chip/60 blur-2xl lg:block" />

          <div className="relative overflow-hidden rounded-xl3 bg-tint px-6 pb-5 pt-5 shadow-soft">
            <div className="flex items-center justify-between">
              <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-actionDeep/70">{t['landing.hero.panel']}</p>
              <span className="chip bg-white/80">{t['landing.hero.live']}</span>
            </div>
            <Tooth3DLazy height={286} />
            <ToothNotes
              notes={[
                { label: t['notes.tip'], text: t['notes.1'] },
                { label: t['notes.good'], text: t['notes.7'] },
                { label: t['notes.calm'], text: t['notes.4'] },
                { label: t['notes.tip'], text: t['notes.2'] },
                { label: t['notes.good'], text: t['notes.8'] },
                { label: t['notes.calm'], text: t['notes.5'] },
                { label: t['notes.tip'], text: t['notes.3'] },
                { label: t['notes.good'], text: t['notes.9'] },
                { label: t['notes.calm'], text: t['notes.6'] },
                { label: t['notes.tip'], text: t['notes.10'] }
              ]}
            />
            <p className="mt-2 text-center text-[11px] font-medium text-ink/45">{t['landing.hero.hint']}</p>
          </div>

          <div className="relative mt-4 rounded-xl2 border border-line bg-white p-4 shadow-soft">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/40">{t['landing.hero.slots']}</p>
              <span className="text-[11px] font-semibold text-action">{t['landing.hero.week']}</span>
            </div>
            <div className="space-y-2">
              {upcoming.slice(0, 3).map((slot) => (
                <div key={slot.id} className="flex items-center gap-3 rounded-xl bg-tint/50 px-3 py-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-action shadow-softer">
                    <Icon name="clock" size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-ink">
                      {sectionCode(slot.section)} · {sectionName(slot.section)}
                    </p>
                    <p className="text-[11px] text-ink/45">
                      {fmtDate(slot.startsAt)} · {fmtTime(slot.startsAt)}
                    </p>
                  </div>
                  <span className="rounded-full bg-successBg px-2 py-0.5 text-[10px] font-bold text-successInk">
                    {t['landing.hero.open']}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute -bottom-6 end-3 hidden rotate-[3deg] rounded-2xl bg-white px-4 py-2.5 shadow-pop sm:block">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-successBg text-successInk">
                <Icon name="check" size={11} />
              </span>
              <p className="text-[11.5px] font-bold text-ink">{t['landing.hero.done']}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="roles" className="border-y border-line bg-tint/50">
        <div className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-action">{t['landing.roles.eyebrow']}</p>
            <h2 className="text-[30px] font-bold leading-tight tracking-[-0.03em] text-ink">{t['landing.roles.title']}</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {roles.map((card) => (
              <article key={card.key} className="card flex flex-col p-6">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.tone} text-actionDeep`}>
                  <Icon name={card.icon} size={21} />
                </span>
                <h3 className="mt-5 text-[18px] font-bold text-ink">{card.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink/60">{card.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-action">{t['landing.steps.eyebrow']}</p>
            <h2 className="text-[30px] font-bold leading-tight tracking-[-0.03em] text-ink">{t['landing.steps.title']}</h2>
          </div>
          <p className="max-w-sm text-[13.5px] leading-relaxed text-ink/55">{t['landing.steps.note']}</p>
        </div>
        <ol className="grid gap-4 md:grid-cols-4">
          {STEP_KEYS.map((s) => (
            <li key={s.n} className="rounded-xl2 border border-line bg-white p-5 shadow-softer">
              <span className="text-[12px] font-bold tracking-[0.14em] text-action">{s.n}</span>
              <h3 className="mt-3 text-[15px] font-bold text-ink">{t[s.title as keyof typeof t]}</h3>
              <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-ink/55">{t[s.body as keyof typeof t]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="leaders" className="bg-tint/50 py-16">
        <div className="mx-auto grid w-full max-w-[1180px] gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-action">{t['landing.leaders.eyebrow']}</p>
            <h2 className="text-[30px] font-bold leading-tight tracking-[-0.03em] text-ink">{t['landing.leaders.title']}</h2>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-ink/60">{t['landing.leaders.body']}</p>
            <div className="mt-6 rounded-xl2 bg-white p-5 shadow-softer">
              <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-ink/40">{t['landing.leaders.how']}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink/60">{t['landing.leaders.howBody']}</p>
            </div>
          </div>
          <div className="space-y-3">
            {leaders.map((s, i) => (
              <div key={s.id} className="flex items-center gap-4 rounded-xl2 border border-line bg-white px-5 py-4 shadow-softer">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-[15px] font-bold ${
                    i === 0 ? 'bg-action text-white' : 'bg-tint text-actionDeep'
                  }`}
                >
                  {i + 1}
                </span>
                <Avatar name={s.user.fullName} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-bold text-ink">{s.user.fullName}</p>
                  <p className="truncate text-[12px] text-ink/50">{s.section ? sectionName(s.section) : '—'}</p>
                </div>
                <div className="text-end">
                  <p className="flex items-center gap-1 text-[15px] font-bold text-ink">
                    <span className="text-[#E0A32B]">
                      <Icon name="star" size={14} />
                    </span>
                    {s.avg.toFixed(1)}
                  </p>
                  <p className="text-[11px] text-ink/45">
                    {s.completedSessions} {t['landing.sessions']}
                  </p>
                </div>
              </div>
            ))}
            {leaders.length === 0 ? (
              <p className="rounded-xl2 border border-dashed border-line bg-white px-5 py-8 text-center text-[13px] text-ink/50">
                {t['landing.leaders.empty']}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section id="sections" className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-action">{t['landing.sections.eyebrow']}</p>
            <h2 className="text-[30px] font-bold leading-tight tracking-[-0.03em] text-ink">{t['landing.sections.title']}</h2>
          </div>
          <Link href="/register" className="pill-soft">{t['landing.sections.cta']}</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((section) => (
            <div key={section.id} className="rounded-xl2 border border-line bg-white p-5 shadow-softer">
              <span className="chip">{sectionCode(section)}</span>
              <h3 className="mt-3 text-[15px] font-bold leading-snug text-ink">{sectionName(section)}</h3>
              <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-ink/55">
                {sectionDescription(section)}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11.5px] font-semibold text-ink/50">
                <span>
                  {section._count.slots} {t['landing.sections.slots']}
                </span>
                <span>
                  {section._count.cases} {t['landing.sections.cases']}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1180px] px-5 pb-20 sm:px-8">
        <div className="relative overflow-hidden rounded-xl3 bg-action px-8 py-12 text-white shadow-pop sm:px-12">
          <div className="absolute -right-10 -top-10 opacity-20">
            <ToothIcon size={220} fill="#ffffff" />
          </div>
          <div className="relative max-w-xl">
            <h2 className="text-[28px] font-bold leading-tight tracking-[-0.03em] sm:text-[32px]">{t['landing.cta.title']}</h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-white/80">{t['landing.cta.body']}</p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <ToothButton href="/register" variant="soft" size="md">
                {t['landing.cta.button']}
              </ToothButton>
              <Link
                href="/login"
                className="rounded-full border border-white/30 px-6 py-3 text-[13.5px] font-semibold text-white transition hover:bg-white/10"
              >
                {t['landing.cta.signIn']}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6 px-5 py-10 sm:px-8 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-action">
                <ToothIcon size={16} />
              </span>
              <span className="text-[15px] font-bold text-ink">{t['app.name']}</span>
            </div>
            <p className="mt-2 max-w-sm text-[12px] leading-relaxed text-ink/45">{t['landing.footer.body']}</p>
          </div>
          <div className="text-[12px] leading-relaxed text-ink/45">
            <p className="mb-1.5 font-bold uppercase tracking-[0.12em] text-ink/40">{t['landing.footer.team']}</p>
            <p>Mariam Ahmed Mansour Abdullah · 24102668</p>
            <p>Haneen Wael Abdelhamed · 24100540</p>
            <p>Rodina Mahmoud Adel Ghanem · 24100549</p>
            <p>Manar Samir Mohamed Rezk · 24100644</p>
            <p>Adham Ahmed Abdelaliem · 24100499</p>
            <p>Omar Ahmed Othman Ahmed Hassan · 24100586</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
