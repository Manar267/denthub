'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import { logoutAction } from '@/lib/actions/auth';

export type MobileNavItem = { href: string; label: string; icon: string; badge?: number };

export default function MobileNav({
  items,
  root,
  moreLabel,
  closeLabel,
  signOutLabel
}: {
  items: MobileNavItem[];
  root: string;
  moreLabel: string;
  closeLabel: string;
  signOutLabel: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || (href !== root && pathname.startsWith(`${href}/`));

  const visible = items.slice(0, 4);
  const rest = items.slice(4);
  const restActive = rest.some((item) => isActive(item.href));

  return (
    <>
      <nav
        className="safe-b fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur lg:hidden"
        aria-label={moreLabel}
      >
        <div className="grid grid-cols-5 items-start gap-1 px-1.5 pt-1.5">
          {visible.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[54px] flex-col items-start justify-start gap-1 rounded-xl2 px-1 py-1.5 text-[10px] font-semibold transition ${
                  active ? 'text-actionDeep' : 'text-ink/55'
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    active ? 'bg-chip text-action' : 'text-ink/45'
                  }`}
                >
                  <Icon name={item.icon} size={18} />
                </span>
                <span className="line-clamp-2 w-full text-center text-[9.5px] leading-[1.2]">{item.label}</span>
                {item.badge ? (
                  <span className="absolute end-1 top-0 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-action px-1 text-[9px] font-bold text-white">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            className={`relative flex min-h-[54px] flex-col items-start justify-start gap-1 rounded-xl2 px-1 py-1.5 text-[10px] font-semibold transition ${
              restActive ? 'text-actionDeep' : 'text-ink/55'
            }`}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                restActive ? 'bg-chip text-action' : 'text-ink/45'
              }`}
            >
              <Icon name="layers" size={18} />
            </span>
            <span className="line-clamp-2 w-full text-center text-[9.5px] leading-[1.2]">{moreLabel}</span>
          </button>
        </div>
      </nav>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={moreLabel}>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full bg-ink/35 backdrop-blur-[2px]"
          />
          <div className="safe-b absolute inset-x-0 bottom-0 animate-riseIn rounded-t-xl3 border-t border-line bg-white px-4 pb-4 pt-3 shadow-pop">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
            <div className="mb-2 flex items-center justify-between px-1">
              <p className="text-[13px] font-bold text-ink">{moreLabel}</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={closeLabel}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-tint text-ink/60"
              >
                <span className="text-[16px] leading-none">×</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex flex-col items-center gap-2 rounded-2xl px-2 py-3 text-center text-[11.5px] font-semibold transition ${
                      active ? 'bg-tint text-actionDeep' : 'bg-[#F7FBFF] text-ink/65'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        active ? 'bg-white text-action shadow-softer' : 'bg-white text-ink/45'
                      }`}
                    >
                      <Icon name={item.icon} size={17} />
                    </span>
                    <span className="leading-tight">{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <form action={logoutAction} className="mt-3">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white py-3 text-[13px] font-semibold text-ink/70"
              >
                <Icon name="logout" size={15} />
                {signOutLabel}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
