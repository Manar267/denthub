'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LOCALE_COOKIE } from '../locale';

export async function setLocaleAction(formData: FormData) {
  const locale = String(formData.get('locale') ?? '') === 'en' ? 'en' : 'ar';
  const next = String(formData.get('next') ?? '/');
  cookies().set(LOCALE_COOKIE, locale, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax'
  });
  redirect(next.startsWith('/') ? next : '/');
}
