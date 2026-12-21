// Renders the 1200×630 share card (og:image / twitter:image) that Facebook,
// WhatsApp, LinkedIn etc. show when someone shares topcandidatebd.com.
//
//   node scripts/build-og-image.mjs public/og-toolkit-v2.png
//
// Edit this file, never the PNG. The chips repeat the landing page's price
// line (en.ts `landing.ctaNote`), so re-run this whenever pricing changes.
// When you do, write to a NEW filename and point OG_IMAGE in src/prerender.tsx
// at it: share sites cache images by URL, so overwriting the old file keeps
// showing the old card. After deploying, press "Scrape Again" for the home
// page in Facebook's Sharing Debugger.
//
// Needs Google Chrome (override with CHROME_PATH) and network access for the
// Google Fonts the site itself uses.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const out = resolve(process.argv[2] ?? 'public/og-toolkit-v2.png');
const CHROME =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const CHIPS = ['Free to sign up', '৳199 · 5 applications', 'Pay with bKash'];

// Brand tokens (src/index.css): brand-700 ink, accent-500 logo orange,
// charcoal-600 body text, cream tile from the app icon (AGENTS.md §10).
const INK = '#0F1B2D';
const ORANGE = '#E8743B';
const BODY = '#4D4A40';
const CREAM = '#F4F1EA';

const mark = readFileSync(new URL('../public/logo-mark.svg', import.meta.url), 'utf8')
  .replace('<svg ', '<svg class="mark" ');

const html = `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,600&family=Hind+Siliguri:wght@500;600&display=block">
<style>
  * { margin: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; overflow: hidden; background: ${CREAM}; }
  body { position: relative; padding: 78px 84px 0; color: ${INK};
         font-family: 'Instrument Sans', 'Hind Siliguri', sans-serif; }
  .brand { display: flex; align-items: center; gap: 14px;
           font: 600 36px/1 'Source Serif 4', serif; letter-spacing: 0.01em; }
  .mark { width: 42px; height: 41px; }
  .brand b { font-weight: 600; color: ${ORANGE}; }
  h1 { margin-top: 44px; font: 600 74px/1.08 'Source Serif 4', serif; letter-spacing: -0.015em; }
  h1 span { color: ${ORANGE}; }
  p { margin-top: 30px; max-width: 900px; font-size: 27px; line-height: 1.4; color: ${BODY}; }
  .chips { display: flex; gap: 14px; margin-top: 36px; }
  .chip { padding: 13px 24px; border: 2px solid ${INK}; border-radius: 999px;
          font-size: 23px; font-weight: 600; line-height: 1; }
  .chip:first-child { background: ${INK}; color: ${CREAM}; }
  .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 16px; background: ${ORANGE}; }
</style></head>
<body>
  <div class="brand">${mark}<span>TOP <b>CANDIDATE</b></span></div>
  <h1>The job application<br>toolkit for <span>Bangladesh</span>.</h1>
  <p>One job post in, a complete application out — tailored resume, cover letter, recruiter email, LinkedIn note &amp; interview prep.</p>
  <div class="chips">${CHIPS.map((c) => `<span class="chip">${c}</span>`).join('')}</div>
  <div class="bar"></div>
</body></html>`;

const page = join(mkdtempSync(join(tmpdir(), 'tc-og-')), 'og.html');
writeFileSync(page, html);
execFileSync(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--window-size=1200,630',
  '--virtual-time-budget=10000',
  `--screenshot=${out}`,
  `file://${page}`,
], { stdio: 'inherit' });
console.log(`wrote ${out}`);
