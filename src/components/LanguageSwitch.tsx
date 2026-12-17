'use client';

import { usePathname } from 'next/navigation';
import { setLocaleAction } from '@/lib/actions/locale';

export default function LanguageSwitch({
  locale,
  label,
  tone = 'light'
}: {
  locale: 'ar' | 'en';
  label: string;
  tone?: 'light' | 'dark';
}) {
  const pathname = usePathname();
  const next = locale === 'ar' ? 'en' : 'ar';

  return (
    <form action={setLocaleAction} className="inline-flex">
      <input type="hidden" name="locale" value={next} />
      <input type="hidden" name="next" value={pathname || '/'} />
      <button
        type="submit"
        aria-label={next === 'ar' ? 'العربية' : 'English'}
        className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition ${
          tone === 'dark'
            ? 'border border-white/30 text-white hover:bg-white/10'
            : 'border border-line bg-white text-ink/70 hover:border-action/40 hover:text-actionDeep'
        }`}
      >
        {label}
      </button>
    </form>
  );
}
