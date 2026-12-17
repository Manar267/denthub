import Link from 'next/link';
import { prisma } from '@/lib/db';
import ToothButton from '@/components/ToothButton';
import { ToothIcon } from '@/components/ToothIcon';
import Icon from '@/components/Icon';
import { Avatar } from '@/components/ui';
import { fmtDate, fmtTime } from '@/lib/format';

export const dynamic = 'force-dynamic';

const ROLE_CARDS = [
  {
    role: 'Patient',
    icon: 'user',
    tone: 'bg-tint',
    copy: 'Register, get verified, book a clinic slot and follow every treatment session from your phone.',
    points: ['Book and cancel appointments', 'Medical profile and dental images', 'Treatment timeline and reviews']
  },
  {
    role: 'Dental Student',
    icon: 'clipboard',
    tone: 'bg-chip',
    copy: 'Browse the cases that match your section, select one, then plan, treat and report with supervision.',
    points: ['Case browsing and selection', 'Treatment plans and sessions', 'Clinical reports and ratings']
  },
  {
    role: 'Administrator',
    icon: 'layers',
    tone: 'bg-[#E7EEFB]',
    copy: 'Verify identities, open sections and slots, assign cases and keep payments and metrics in order.',
    points: ['Identity verification queue', 'Sections, slots and assignments', 'Payments, audit and broadcast']
  }
];

const STEPS = [
  { n: '01', title: 'Create your account', body: 'Patients register with their national ID, students with their university ID and section.' },
  { n: '02', title: 'Get verified and booked', body: 'The administrator verifies the patient identity, then the patient books a clinic slot.' },
  { n: '03', title: 'A student takes the case', body: 'Students browse cases in their section, select one, and build a treatment plan.' },
  { n: '04', title: 'Treat, report, review', body: 'Every session is logged, reported and finally reviewed by the patient.' }
];

export default async function LandingPage() {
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

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-[1180px] items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tint text-action shadow-softer">
            <ToothIcon size={19} />
          </span>
          <span>
            <span className="block text-[19px] font-bold leading-none tracking-[-0.03em] text-ink">DentHub</span>
            <span className="mt-1 block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink/40">
              Dental coordination
            </span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-[13.5px] font-semibold text-ink/60 md:flex">
          <a href="#roles" className="hover:text-ink">Roles</a>
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#sections" className="hover:text-ink">Sections</a>
          <a href="#leaders" className="hover:text-ink">Top students</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="pill-line hidden sm:inline-flex">Sign in</Link>
          <Link href="/register" className="pill-primary">Create account</Link>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-[1180px] items-center gap-12 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-8 lg:pb-24 lg:pt-14">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-tint px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-action">
            <ToothIcon size={11} />
            CSE251 · Alamein International University
          </span>
          <h1 className="mt-6 text-[40px] font-bold leading-[1.05] tracking-[-0.035em] text-ink sm:text-[52px]">
            Dental care that stays
            <span className="text-action"> coordinated</span> from first booking to last session.
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink/60">
            DentHub is the clinical layer between the university&apos;s dental sections, its students and the patients
            they treat. One place for verification, appointments, cases, treatment progress, clinical reports and the
            payments behind them.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <ToothButton href="/register" size="lg">Create your account</ToothButton>
            <Link href="/login" className="pill-line px-6 py-3 text-[14px]">I already have an account</Link>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4">
            {[
              { k: 'Patients', v: patientCount },
              { k: 'Students', v: studentCount },
              { k: 'Cases', v: caseCount },
              { k: 'Sessions', v: sessionCount }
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
          <div className="relative rounded-xl3 bg-tint p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-actionDeep/70">Next clinic slot</p>
              <span className="chip bg-white/80">{upcoming[0]?.section.code ?? 'CONS'}</span>
            </div>
            <p className="mt-4 text-[34px] font-bold leading-none tracking-[-0.03em] text-ink">
              {upcoming[0] ? fmtTime(upcoming[0].startsAt) : '09:00 AM'}
            </p>
            <p className="mt-2 text-[14px] font-semibold text-ink/70">
              {upcoming[0] ? fmtDate(upcoming[0].startsAt) : 'Today'} · {upcoming[0]?.section.name ?? 'Conservative Dentistry'}
            </p>

            <div className="mt-6 space-y-2.5">
              {upcoming.slice(0, 3).map((slot) => (
                <div key={slot.id} className="flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 shadow-softer">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tint text-action">
                    <Icon name="clock" size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-ink">{slot.section.name}</p>
                    <p className="text-[11.5px] text-ink/50">
                      {fmtDate(slot.startsAt)} · {fmtTime(slot.startsAt)} · {slot.room}
                    </p>
                  </div>
                  <span className="rounded-full bg-successBg px-2.5 py-1 text-[10.5px] font-bold text-successInk">Open</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
              <span className="text-[12px] font-semibold text-ink/60">Treatment progress</span>
              <span className="text-[12px] font-bold text-actionDeep">3 of 5 sessions</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/70">
              <div className="h-full w-3/5 rounded-full bg-action" />
            </div>
          </div>

          <div className="absolute -bottom-9 -left-8 hidden w-[210px] rotate-[-3deg] rounded-2xl bg-white p-4 shadow-pop sm:block">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-successBg text-successInk">
                <Icon name="check" size={13} />
              </span>
              <p className="text-[12px] font-bold text-ink">Session 3 completed</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-ink/55">Scaling · lower right quadrant</p>
          </div>

          <div className="absolute -right-4 -top-7 hidden rotate-[4deg] rounded-2xl bg-white px-4 py-2.5 shadow-pop sm:block">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">Identity</p>
            <p className="text-[12.5px] font-bold text-successInk">Verified patient</p>
          </div>
        </div>
      </section>

      <section id="roles" className="border-y border-line bg-tint/50">
        <div className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-action">Three roles, one platform</p>
            <h2 className="text-[30px] font-bold leading-tight tracking-[-0.03em] text-ink">
              Everyone sees exactly the part of the clinic they need.
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {ROLE_CARDS.map((card) => (
              <article key={card.role} className="card flex flex-col p-6">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.tone} text-actionDeep`}>
                  <Icon name={card.icon} size={21} />
                </span>
                <h3 className="mt-5 text-[18px] font-bold text-ink">{card.role}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink/60">{card.copy}</p>
                <ul className="mt-5 space-y-2 border-t border-line pt-4">
                  {card.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-[12.5px] text-ink/65">
                      <span className="mt-0.5 text-action">
                        <Icon name="check" size={13} />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-action">The patient journey</p>
            <h2 className="text-[30px] font-bold leading-tight tracking-[-0.03em] text-ink">Four steps, no paper file</h2>
          </div>
          <p className="max-w-sm text-[13.5px] leading-relaxed text-ink/55">
            Each step is a use case in the system: registration, identity verification, case selection and treatment
            progress.
          </p>
        </div>
        <ol className="grid gap-4 md:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-xl2 border border-line bg-white p-5 shadow-softer">
              <span className="text-[12px] font-bold tracking-[0.14em] text-action">{s.n}</span>
              <h3 className="mt-3 text-[15px] font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink/55">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="leaders" className="bg-tint/50 py-16">
        <div className="mx-auto grid w-full max-w-[1180px] gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-action">This month</p>
            <h2 className="text-[30px] font-bold leading-tight tracking-[-0.03em] text-ink">Top three dental students</h2>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-ink/60">
              Rankings combine the average patient rating with completed supervised sessions. Only students with at
              least one verified review are eligible.
            </p>
            <div className="mt-6 rounded-xl2 bg-white p-5 shadow-softer">
              <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-ink/40">How a rating is earned</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink/60">
                A patient may review a student only after a completed session on their own case, and only once per
                session. The average is recalculated immediately.
              </p>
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
                  <p className="text-[12px] text-ink/50">{s.section?.name ?? 'General clinic'}</p>
                </div>
                <div className="text-right">
                  <p className="flex items-center gap-1 text-[15px] font-bold text-ink">
                    <span className="text-[#E0A32B]">
                      <Icon name="star" size={14} />
                    </span>
                    {s.avg.toFixed(1)}
                  </p>
                  <p className="text-[11px] text-ink/45">{s.completedSessions} sessions</p>
                </div>
              </div>
            ))}
            {leaders.length === 0 ? (
              <p className="rounded-xl2 border border-dashed border-line bg-white px-5 py-8 text-center text-[13px] text-ink/50">
                No student has been reviewed yet this month.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section id="sections" className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-action">Clinical sections</p>
            <h2 className="text-[30px] font-bold leading-tight tracking-[-0.03em] text-ink">Where treatment happens</h2>
          </div>
          <Link href="/register" className="pill-soft">Book your first visit</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((section) => (
            <div key={section.id} className="rounded-xl2 border border-line bg-white p-5 shadow-softer">
              <span className="chip">{section.code}</span>
              <h3 className="mt-3 text-[15px] font-bold leading-snug text-ink">{section.name}</h3>
              <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-ink/55">{section.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11.5px] font-semibold text-ink/50">
                <span>{section._count.slots} slots</span>
                <span>{section._count.cases} cases</span>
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
            <h2 className="text-[28px] font-bold leading-tight tracking-[-0.03em] sm:text-[32px]">
              Ready for your first appointment?
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-white/80">
              Create an account, complete your medical profile and book a slot in the section that fits your case.
              Patients under review can still fill in their profile while the administrator verifies their identity.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <ToothButton href="/register" variant="soft" size="md">Create your account</ToothButton>
              <Link href="/login" className="rounded-full border border-white/30 px-6 py-3 text-[13.5px] font-semibold text-white transition hover:bg-white/10">
                Sign in to DentHub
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
              <span className="text-[15px] font-bold text-ink">DentHub</span>
            </div>
            <p className="mt-2 max-w-sm text-[12px] leading-relaxed text-ink/45">
              University dental healthcare coordination platform. CSE251 Software Engineering, Faculty of Computer
              Science &amp; Engineering, Alamein International University.
            </p>
          </div>
          <div className="text-[12px] leading-relaxed text-ink/45">
            <p className="mb-1.5 font-bold uppercase tracking-[0.12em] text-ink/40">Project team</p>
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
