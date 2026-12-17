import { cookies } from 'next/headers';
import { DEFAULT_LOCALE, getDict, isLocale, type Dict, type Locale } from './i18n';

export const LOCALE_COOKIE = 'denthub_locale';

export function getLocale(): Locale {
  const value = cookies().get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function getI18n(): { locale: Locale; t: Dict; dir: 'rtl' | 'ltr' } {
  const locale = getLocale();
  return { locale, t: getDict(locale), dir: locale === 'ar' ? 'rtl' : 'ltr' };
}
