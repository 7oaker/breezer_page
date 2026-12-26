#!/usr/bin/env node
/**
 * The app's screens for the website, out of the pictures `npm run store:app` took: the iPhone's
 * status bar drawn on top, as WebP, in the website's languages. The homepage's phones, its
 * carousel and the blog's headers read them through src/lib/appShots.ts.
 *
 *   npm run site:shots
 *
 *   src/assets/images/screens/app/<lang>/<screen>.webp
 */
import { mkdirSync, readdirSync } from 'node:fs';
import sharp from 'sharp';

const IN = new URL('../../react_Breezer/aso/shots/app/phone/', import.meta.url).pathname;
const OUT = new URL('../src/assets/images/screens/app/', import.meta.url).pathname;
const SITE = ['en', 'de', 'sv'];
/** What the website shows of them. A chat was taken once per store, the taller one is a phone's. */
const NAMES = {
  press: 'press', stats: 'stats', 'stats-day': 'stats-day', 'stats-month': 'stats-month', 'stats-year': 'stats-year',
  ranking: 'ranking', community: 'community-track-iphone', plan: 'plan', streak: 'streak', games: 'games', merch: 'merch',
  quit: 'quit', journey: 'journey', health: 'health', craving: 'craving', wave: 'wave', reasons: 'reasons',
  tips: 'tips', goals: 'goals', chat: 'chat-iphone',
};

/** The bar of an iPhone at 9:41, in points of the picture (402 wide). Dark on a bright picture. */
const bar = (ink) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1206" height="180" viewBox="0 0 402 60" fill="${ink}">
  <text x="62" y="40" font-family="SF Pro Text, SF Pro, Helvetica Neue" font-size="17" font-weight="600" text-anchor="middle">9:41</text>
  <g transform="translate(296 28)">
    <rect x="0" y="7.5" width="3.2" height="4.5" rx="1"/><rect x="4.9" y="5" width="3.2" height="7" rx="1"/><rect x="9.8" y="2.5" width="3.2" height="9.5" rx="1"/><rect x="14.7" y="0" width="3.2" height="12" rx="1"/>
  </g>
  <g transform="translate(320 28)" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round">
    <path d="M1.4 4.2a10.4 10.4 0 0 1 14.2 0"/><path d="M4.2 7.3a6.4 6.4 0 0 1 8.6 0"/><circle cx="8.5" cy="10.6" r="1.1" fill="${ink}" stroke-width="1"/>
  </g>
  <g transform="translate(343 27.5)">
    <rect x=".5" y=".5" width="24" height="12" rx="3.8" fill="none" stroke="${ink}" stroke-opacity=".4"/><rect x="2" y="2" width="21" height="9" rx="2.5"/><path d="M26 4.6v3.8c.8-.3 1.3-1 1.3-1.9s-.5-1.6-1.3-1.9z" fill-opacity=".45"/>
  </g>
</svg>`);

for (const lang of SITE) {
  mkdirSync(`${OUT}${lang}`, { recursive: true });
  const there = new Set(readdirSync(`${IN}${lang}`));
  await Promise.all(Object.entries(NAMES).map(async ([name, from]) => {
    if (!there.has(`${from}.png`)) throw new Error(`No picture of "${from}" in ${lang}. Run \`npm run store:app\` first.`);
    await sharp(`${IN}${lang}/${from}.png`)
      .composite([{ input: bar(name === 'merch' ? '#161622' : '#ffffff'), left: 0, top: 0 }])
      .webp({ quality: 88 })
      .toFile(`${OUT}${lang}/${name}.webp`);
  }));
}
await sharp(`${IN}en/land.png`).webp({ quality: 92 }).toFile(`${OUT}land.webp`);
console.log(`${SITE.length * Object.keys(NAMES).length + 1} pictures to ${OUT}`);
