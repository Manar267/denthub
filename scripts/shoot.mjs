/**
 * DentHub screenshot harness.
 * Requires the app to be running (npm run start) on BASE_URL.
 *   node scripts/shoot.mjs            -> every page
 *   node scripts/shoot.mjs landing    -> only names containing "landing"
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT = process.env.SHOT_DIR || '/downloads/denthub-shots';
const filter = process.argv[2] || '';
const FROM = Number(process.env.FROM || 1);
const LOCALE = process.env.LOCALE || 'ar';
const TO = Number(process.env.TO || 99);

mkdirSync(OUT, { recursive: true });

const prisma = new PrismaClient();
const consSection = await prisma.section.findUnique({ where: { code: 'CONS' } });
const openCase = await prisma.patientCase.findFirst({ where: { status: 'OPEN' }, orderBy: { createdAt: 'asc' } });
await prisma.$disconnect();

const CONS = consSection?.id ?? '';
const OPEN_CASE = openCase?.id ?? '';

const ACCOUNTS = {
  patient: { email: 'youssef.tarek@gmail.com', password: 'denthub123' },
  student: { email: 'yara.hossam@aiu.edu.eg', password: 'denthub123' },
  admin: { email: 'admin@denthub.eg', password: 'denthub123' }
};

const PAGES = [
  { name: '01-landing', path: '/' },
  { name: '02-login', path: '/login' },
  { name: '03-register', path: '/register?role=STUDENT' },

  { name: '04-patient-dashboard', path: '/patient', role: 'patient' },
  { name: '05-patient-book-section', path: '/patient/book', role: 'patient' },
  { name: '06-patient-book-slots', path: `/patient/book?section=${CONS}`, role: 'patient' },
  { name: '07-patient-appointments', path: '/patient/appointments', role: 'patient' },
  { name: '08-patient-progress', path: '/patient/progress', role: 'patient' },
  { name: '09-patient-profile', path: '/patient/profile', role: 'patient' },
  { name: '10-patient-notifications', path: '/patient/notifications', role: 'patient' },

  { name: '11-student-dashboard', path: '/student', role: 'student' },
  { name: '12-student-cases', path: '/student/cases', role: 'student' },
  { name: '13-student-case-detail', path: `/student/cases/${OPEN_CASE}`, role: 'student' },
  { name: '14-student-assignments', path: '/student/assignments', role: 'student' },
  { name: '15-student-sessions', path: '/student/sessions', role: 'student' },
  { name: '16-student-reports', path: '/student/reports', role: 'student' },
  { name: '17-student-performance', path: '/student/performance', role: 'student' },

  { name: '18-admin-dashboard', path: '/admin', role: 'admin' },
  { name: '19-admin-sections', path: '/admin/sections', role: 'admin' },
  { name: '20-admin-slots', path: '/admin/slots', role: 'admin' },
  { name: '21-admin-cases', path: '/admin/cases', role: 'admin' },
  { name: '22-admin-payments', path: '/admin/payments', role: 'admin' },
  { name: '23-admin-users', path: '/admin/users', role: 'admin' },
  { name: '24-admin-notifications', path: '/admin/notifications', role: 'admin' },

  { name: '25-student-notifications', path: '/student/notifications', role: 'student' }
];

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--font-render-hinting=none',
    '--force-color-profile=srgb',
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl'
  ]
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function newPage() {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 950, deviceScaleFactor: 2 });
  page.setDefaultNavigationTimeout(45000);
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setCookie', {
    name: 'denthub_locale',
    value: LOCALE,
    domain: 'localhost',
    path: '/'
  });
  await cdp.detach();
  return page;
}

async function login(page, account) {
  const cdp = await page.createCDPSession();
  await cdp.send('Network.clearBrowserCookies');
  await cdp.send('Network.setCookie', {
    name: 'denthub_locale',
    value: LOCALE,
    domain: 'localhost',
    path: '/'
  });
  await cdp.detach();
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  await page.type('#email', account.email);
  await page.type('#password', account.password);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {}),
    page.focus('#password').then(() => page.keyboard.press('Enter'))
  ]);
  await sleep(600);
}

const sessions = {};
async function pageFor(role) {
  if (role === 'public') {
    if (!sessions.public) sessions.public = await newPage();
    return sessions.public;
  }
  if (!sessions[role]) {
    const p = await newPage();
    await login(p, ACCOUNTS[role]);
    sessions[role] = p;
  }
  return sessions[role];
}

let failures = 0;
for (const item of PAGES) {
  if (filter && !item.name.includes(filter)) continue;
  const idx = Number(item.name.slice(0, 2));
  if (idx < FROM || idx > TO) continue;
  const active = await pageFor(item.role || 'public');
  const target = item.path;

  let response;
  try {
    response = await active.goto(`${BASE}${target}`, { waitUntil: 'networkidle2' });
  } catch (err) {
    console.log(`ERR  ${item.name}  ${target}  ${err.message}`);
    failures++;
    continue;
  }
  await sleep(1250);
  const file = `${OUT}/${item.name}.png`;
  await active.screenshot({ path: file, fullPage: true });
  const heading = await active.$eval('h1', (el) => el.textContent?.trim()).catch(() => '(no h1)');
  console.log(`${response?.status()}  ${item.name}  ${target}  ->  "${heading}"`);
}

await browser.close();
console.log(`done -> ${OUT} (${failures} failures)`);
