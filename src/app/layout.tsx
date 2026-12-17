import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const sans = localFont({
  src: '../fonts/Inter-latin.woff2',
  variable: '--font-latin',
  display: 'swap',
  weight: '300 800'
});

const arabic = localFont({
  src: '../fonts/Cairo-arabic.woff2',
  variable: '--font-arabic',
  display: 'swap',
  weight: '400 800'
});
import ToothField from '@/components/ToothField';
import { getLocale } from '@/lib/locale';

export const metadata: Metadata = {
  title: 'DentHub · University Dental Healthcare Coordination',
  description:
    'DentHub connects patients, dental students and administrators across Alamein International University dental sections.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = getLocale();
  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={`${sans.variable} ${arabic.variable}`}>
      <body className="min-h-screen bg-white font-sans antialiased">
        <ToothField />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
