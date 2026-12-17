'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './Icon';

export type NavItem = { href: string; label: string; icon: string; badge?: number };

export default function NavLinks({ items, root }: { items: NavItem[]; root: string }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = pathname === item.href || (item.href !== root && pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[14px] font-semibold transition ${
              active ? 'bg-tint text-actionDeep shadow-softer' : 'text-ink/65 hover:bg-tint/60 hover:text-ink'
            }`}
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                active ? 'bg-white text-action shadow-softer' : 'bg-tint/70 text-ink/45 group-hover:text-action'
              }`}
            >
              <Icon name={item.icon} size={16} />
            </span>
            <span className="flex-1">{item.label}</span>
            {item.badge ? (
              <span className="rounded-full bg-action px-2 py-0.5 text-[11px] font-bold text-white">{item.badge}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
