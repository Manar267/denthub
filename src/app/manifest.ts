import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'DentHub — عيادة الأسنان الجامعية | University Dental Clinic',
    short_name: 'DentHub',
    description:
      'احجز مواعيد الأسنان، وتابع حالتك وعلاجك مع طلاب وأطباء أسنان جامعة العلمين الدولية. Book dental appointments and follow your treatment at Alamein International University.',
    start_url: '/',
    scope: '/',
    id: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'portrait',
    background_color: '#FFFFFF',
    theme_color: '#EAF4FF',
    lang: 'ar',
    dir: 'auto',
    categories: ['health', 'medical', 'education'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ],
    shortcuts: [
      { name: 'مواعيدي | My appointments', short_name: 'المواعيد', url: '/patient/appointments' },
      { name: 'احجز ميعاد | Book', short_name: 'احجز', url: '/patient/book' }
    ]
  };
}
