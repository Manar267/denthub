/**
 * Responsive + PWA verification.
 *   node scripts/check-mobile.mjs           -> both widths, all pages, PWA checks
 *   node scripts/check-mobile.mjs 390       -> one width
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT = process.env.SHOT_DIR || '/downloads/denthub-shots-mobile';
const only = process.env.ONLY_WIDTH ? Number(process.env.ONLY_WIDTH) : null;
const FROM = Number(process.env.FROM || 1);
const TO = Number(process.env.TO || 99);
const SKIP_PWA = process.env.SKIP_PWA === '1';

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
  { name: '25-offline', path: '/offline.html' }
];

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader']
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function newPage(width, context) {
  const page = context ? await context.newPage() : await browser.newPage();
  await page.setViewport({ width, height: 844, deviceScaleFactor: 2, isMobile: width < 500, hasTouch: width < 500 });
  page.setDefaultNavigationTimeout(45000);
  return page;
}

async function login(page, account) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  await page.type('#email', account.email);
  await page.type('#password', account.password);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {}),
    page.focus('#password').then(() => page.keyboard.press('Enter'))
  ]);
  await sleep(500);
}

const widths = only ? [only] : [390, 768];
const report = [];
const overflow = [];

for (const width of widths) {
  const sessions = {};
  const contexts = {};
  const pageFor = async (role) => {
    if (sessions[role]) return sessions[role];
    if (!contexts[role]) contexts[role] = await browser.createBrowserContext();
    const p = await newPage(width, contexts[role]);
    if (role !== 'public') await login(p, ACCOUNTS[role]);
    sessions[role] = p;
    return p;
  };

  for (const item of PAGES) {
    const idx = Number(item.name.slice(0, 2));
    if (idx < FROM || idx > TO) continue;
    const page = await pageFor(item.role || 'public');
    let status = 0;
    try {
      const res = await page.goto(`${BASE}${item.path}`, { waitUntil: 'domcontentloaded' });
      status = res?.status() ?? 0;
    } catch (err) {
      report.push(`${width}  ERR ${item.name} ${err.message}`);
      continue;
    }
    await sleep(900);
    const metrics = await page.evaluate(() => {
      const docW = document.documentElement.scrollWidth;
      const winW = window.innerWidth;
      const bad = [];
      if (docW > winW + 1) {
        for (const el of Array.from(document.querySelectorAll('body *'))) {
          const r = el.getBoundingClientRect();
          if (r.width === 0) continue;
          if (r.right > winW + 2 || r.left < -2) {
            const cls = (el.className || '').toString().slice(0, 70);
            bad.push(`${el.tagName.toLowerCase()}.${cls} [${Math.round(r.left)}..${Math.round(r.right)}]`);
            if (bad.length >= 4) break;
          }
        }
      }
      return { docW, winW, bad };
    });
    if (metrics.docW > metrics.winW + 1) {
      overflow.push(`${width}  ${item.name}  doc=${metrics.docW} win=${metrics.winW}  ${metrics.bad.join(' | ')}`);
    }
    await page.screenshot({ path: `${OUT}/${width}-${item.name}.png`, fullPage: true });
    report.push(`${width}  ${status}  ${item.name}`);
  }

  for (const c of Object.values(contexts)) await c.close().catch(() => {});
}

/* ---------- PWA checks ---------- */
const pwa = {};
if (!SKIP_PWA) {
  const ctx = await browser.createBrowserContext();
  const page = await newPage(390, ctx);
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle2' });

  pwa.manifestLink = await page.evaluate(() => {
    const link = document.querySelector('link[rel="manifest"]');
    return link ? link.getAttribute('href') : null;
  });

  pwa.manifest = await page.evaluate(async (href) => {
    if (!href) return { error: 'no manifest link' };
    const res = await fetch(href);
    const json = await res.json();
    return {
      status: res.status,
      name: json.name,
      short_name: json.short_name,
      display: json.display,
      start_url: json.start_url,
      theme_color: json.theme_color,
      background_color: json.background_color,
      icons: (json.icons || []).map((i) => `${i.sizes}:${i.purpose || 'any'}:${i.src}`)
    };
  }, pwa.manifestLink);

  pwa.iconStatus = await page.evaluate(async (href) => {
    const res = await fetch(href);
    const json = await res.json();
    const out = [];
    for (const icon of json.icons || []) {
      const r = await fetch(icon.src);
      out.push(`${icon.src} ${r.status} ${r.headers.get('content-type')}`);
    }
    return out;
  }, pwa.manifestLink || '/manifest.webmanifest');

  pwa.meta = await page.evaluate(() => ({
    viewport: document.querySelector('meta[name="viewport"]')?.getAttribute('content'),
    themeColor: document.querySelector('meta[name="theme-color"]')?.getAttribute('content'),
    appleCapable: document.querySelector('meta[name="apple-mobile-web-app-capable"]')?.getAttribute('content'),
    appleIcon: document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href')
  }));

  pwa.sw = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return { supported: false };
    const reg = await navigator.serviceWorker.ready;
    return {
      supported: true,
      scope: reg.scope,
      active: !!reg.active,
      state: reg.active?.state,
      controlling: !!navigator.serviceWorker.controller
    };
  });

  await page.reload({ waitUntil: 'networkidle2' });
  pwa.controllingAfterReload = await page.evaluate(() => !!navigator.serviceWorker.controller);
  pwa.cacheEntries = await page.evaluate(async () => {
    const keys = await caches.keys();
    const out = {};
    for (const k of keys) {
      const c = await caches.open(k);
      out[k] = (await c.keys()).map((r) => new URL(r.url).pathname).slice(0, 12);
    }
    return out;
  });

  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  const cut = (offline) =>
    cdp.send('Network.emulateNetworkConditions', {
      offline,
      latency: 0,
      downloadThroughput: offline ? 0 : -1,
      uploadThroughput: offline ? 0 : -1
    });

  await cut(true);

  // 1. a page already visited comes back from the cache
  let cachedText = '';
  try {
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await sleep(600);
    cachedText = await page.evaluate(() => document.body.innerText.slice(0, 120));
  } catch (err) {
    cachedText = `navigation error: ${err.message}`;
  }
  pwa.offlineCachedPage = cachedText.replace(/\s+/g, ' ').trim();

  // 2. a page never visited falls back to the offline page
  let fallbackText = '';
  try {
    await page.goto(`${BASE}/student/performance?probe=1`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await sleep(600);
    fallbackText = await page.evaluate(() => document.body.innerText.slice(0, 200));
  } catch (err) {
    fallbackText = `navigation error: ${err.message}`;
  }
  pwa.offlineFallback = fallbackText.replace(/\s+/g, ' ').trim();
  await page.screenshot({ path: `${OUT}/pwa-offline.png`, fullPage: true });

  await cut(false);
  await page.close();
  await ctx.close().catch(() => {});
}

console.log(report.join('\n'));
console.log('\n=== overflow ===');
console.log(overflow.length ? overflow.join('\n') : 'none');
console.log('\n=== pwa ===');
console.log(JSON.stringify(pwa, null, 2));

await browser.close();
