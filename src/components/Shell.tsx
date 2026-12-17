import Link from 'next/link';
import Icon from './Icon';
import NavLinks, { type NavItem } from './NavLinks';
import { ToothIcon } from './ToothIcon';
import { Avatar } from './ui';
import { firstName, surname } from '@/lib/format';
import { getI18n } from '@/lib/locale';
import LanguageSwitch from './LanguageSwitch';
import { logoutAction } from '@/lib/actions/auth';

export type ShellUser = {
  fullName: string;
  email: string;
  role: string;
};

export default function Shell({
  user,
  roleLabel,
  nav,
  root,
  notificationHref,
  notificationCount = 0,
  children
}: {
  user: ShellUser;
  roleLabel: string;
  nav: NavItem[];
  root: string;
  notificationHref: string;
  notificationCount?: number;
  children: React.ReactNode;
}) {
  const { locale, t } = getI18n();

  return (
    <div className="min-h-screen bg-transparent">
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-[268px] flex-col border-e border-line bg-white/90 px-4 py-6 backdrop-blur lg:flex">
        <Link href={root} className="mb-7 flex items-center gap-3 px-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tint text-action shadow-softer">
            <ToothIcon size={19} />
          </span>
          <span>
            <span className="block text-[19px] font-bold leading-none tracking-[-0.03em] text-ink">DentHub</span>
            <span className="mt-1 block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink/40">
              {roleLabel}
            </span>
          </span>
        </Link>

        <NavLinks items={nav} root={root} />

        <div className="mt-auto rounded-xl2 bg-tint/70 p-3.5">
          <div className="flex items-center gap-2.5">
            <Avatar name={user.fullName} size={34} />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-ink">{user.fullName}</p>
              <p className="truncate text-[11.5px] text-ink/50">{user.email}</p>
            </div>
          </div>
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2 text-[12.5px] font-semibold text-ink/70 shadow-softer transition hover:text-actionDeep"
            >
              <Icon name="logout" size={14} />
              {t['app.signOut']}
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:ps-[268px]">
        <header className="sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur">
          <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between gap-4 px-5 sm:px-8">
            <Link href={root} className="flex items-center gap-2 lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tint text-action">
                <ToothIcon size={15} />
              </span>
              <span className="text-[16px] font-bold tracking-tight text-ink">DentHub</span>
            </Link>
            <div className="hidden items-center gap-2 text-[12.5px] font-semibold text-ink/45 lg:flex">
              <span className="rounded-full bg-tint px-3 py-1 text-actionDeep">{roleLabel}</span>
              <span className="text-ink/25">/</span>
              <span>{t['app.university']}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <LanguageSwitch locale={locale} label={t['app.language']} />
              <Link
                href={notificationHref}
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink/60 transition hover:text-actionDeep"
                aria-label="Notifications"
              >
                <Icon name="bell" size={17} />
                {notificationCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-action px-1 text-[10px] font-bold text-white">
                    {notificationCount}
                  </span>
                ) : null}
              </Link>
              <div className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3">
                <Avatar name={user.fullName} size={28} />
                <span className="hidden text-[12.5px] font-semibold text-ink sm:block">{firstName(user.fullName)} {surname(user.fullName)}</span>
              </div>
            </div>
          </div>
          <div className="border-t border-line/70 px-3 py-2 lg:hidden">
            <div className="flex gap-1 overflow-x-auto pb-1">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap rounded-full bg-tint/70 px-3 py-1.5 text-[12px] font-semibold text-ink/70"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1180px] px-5 pb-16 pt-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
