/**
 * Offline fallback check with a real network cut: the Next server is killed,
 * so the service worker's fetch genuinely fails.
 *   node scripts/check-offline.mjs
 */
import puppeteer from 'puppeteer-core';
import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT = process.env.SHOT_DIR || '/downloads/denthub-shots-mobile';
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage']
});
const ctx = await browser.createBrowserContext();
const page = await ctx.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

page.on('console', (m) => {
  const txt = m.text();
  if (/error|fail/i.test(txt)) console.log('console:', txt.slice(0, 160));
});
page.on('pageerror', (e) => console.log('pageerror:', String(e).slice(0, 160)));

await page.goto(`${BASE}/`, { waitUntil: 'networkidle2' });
await page.evaluate(async () => {
  await navigator.serviceWorker.ready;
});
await page.reload({ waitUntil: 'networkidle2' });
const controlling = await page.evaluate(() => !!navigator.serviceWorker.controller);
console.log('sw controlling:', controlling);

execSync('pkill -9 -f "next[-]server" || true');
await new Promise((r) => setTimeout(r, 1500));

// 1. visited page -> cached copy
let cached = '';
try {
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await new Promise((r) => setTimeout(r, 800));
  cached = await page.evaluate(() => document.body.innerText.slice(0, 120));
  await page.screenshot({ path: `${OUT}/pwa-offline-cached.png`, fullPage: false });
} catch (err) {
  cached = `navigation error: ${err.message}`;
}
console.log('cached page offline ->', cached.replace(/\s+/g, ' ').trim());

// 2. never-visited page -> offline fallback
let fallback = '';
try {
  await page.goto(`${BASE}/student/performance`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await new Promise((r) => setTimeout(r, 800));
  fallback = await page.evaluate(() => `${location.pathname} :: ${document.body.innerHTML.length} chars :: ${document.body.innerText.slice(0, 200)}`);
  await page.screenshot({ path: `${OUT}/pwa-offline.png`, fullPage: false });
} catch (err) {
  fallback = `navigation error: ${err.message}`;
}
console.log('fallback offline ->', fallback.replace(/\s+/g, ' ').trim());

await browser.close();
