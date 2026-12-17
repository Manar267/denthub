/**
 * Generate the DentHub PWA icon set from the tooth mark.
 *   node scripts/icons.mjs
 * Writes public/icons/*.png plus app/icon.png and app/apple-icon.png (Next metadata).
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const TOOTH =
  'M50 5.5c-11.6 0-18.4 5.6-26.6 5.6C13.6 11.1 5.5 19.4 5.5 33.2c0 12 6.1 19.9 9.2 32 2.9 11.3 4.9 29.4 8.9 42.9 2.1 7.1 9.4 7.6 11.4-.4 2.3-9.4 4.4-24.3 9.3-31.3 1.9-2.7 9.5-2.7 11.4 0 4.9 7 7 21.9 9.3 31.3 2 8 9.3 7.5 11.4.4 4-13.5 6-31.6 8.9-42.9 3.1-12.1 9.2-20 9.2-32 0-13.8-8.1-22.1-17.9-22.1-8.2 0-15-5.6-26.6-5.6Z';

function html(size, { bg, fg, pad, radius }) {
  const inner = size * (1 - pad * 2);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;padding:0;width:${size}px;height:${size}px;background:${bg};}
    .wrap{width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;background:${bg};border-radius:${radius}px;}
    svg{width:${inner}px;height:${inner * 1.2}px;display:block;}
  </style></head><body><div class="wrap">
    <svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg"><path d="${TOOTH}" fill="${fg}"/></svg>
  </div></body></html>`;
}

const TARGETS = [
  { file: 'public/icons/icon-192.png', size: 192, bg: '#EAF4FF', fg: '#2E7BD6', pad: 0.18, radius: 0 },
  { file: 'public/icons/icon-512.png', size: 512, bg: '#EAF4FF', fg: '#2E7BD6', pad: 0.18, radius: 0 },
  { file: 'public/icons/maskable-512.png', size: 512, bg: '#2E7BD6', fg: '#FFFFFF', pad: 0.26, radius: 0 },
  { file: 'src/app/icon.png', size: 64, bg: '#EAF4FF', fg: '#2E7BD6', pad: 0.16, radius: 0 },
  { file: 'src/app/apple-icon.png', size: 180, bg: '#EAF4FF', fg: '#2E7BD6', pad: 0.18, radius: 0 }
];

mkdirSync('public/icons', { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1', '--hide-scrollbars']
});

const page = await browser.newPage();
for (const t of TARGETS) {
  await page.setViewport({ width: t.size, height: t.size, deviceScaleFactor: 1 });
  await page.setContent(html(t.size, t), { waitUntil: 'load' });
  await page.screenshot({ path: t.file, clip: { x: 0, y: 0, width: t.size, height: t.size } });
  console.log('wrote', t.file, t.size);
}
await browser.close();
