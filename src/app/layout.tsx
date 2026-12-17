import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const sans = localFont({
  src: '../fonts/Inter-latin.woff2',
  variable: '--font-sans',
  display: 'swap',
  weight: '300 800'
});
import ToothBackground from '@/components/ToothBackground';

export const metadata: Metadata = {
  title: 'DentHub · University Dental Healthcare Coordination',
  description:
    'DentHub connects patients, dental students and administrators across Alamein International University dental sections.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="min-h-screen bg-white font-sans antialiased">
        <ToothBackground />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
