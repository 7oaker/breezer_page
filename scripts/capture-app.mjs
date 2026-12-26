#!/usr/bin/env node
/**
 * Photographs the app's own screens for the store images and the website: the real app in the
 * iOS simulator, with made-up people (src/data/storeWorld.ts), in every language.
 *
 * The app opens its development-only route /store-shots (react_Breezer app/store-shots.jsx),
 * which asks the small server here what to show, says when it stands, and waits for the
 * picture. Nobody taps, nothing is read from or written to Appwrite.
 *
 * Do not write into react_Breezer while it runs: Metro watches the folder and refreshes the app.
 *
 * Needs, in react_Breezer: Metro (`npx expo start`) and a simulator that has the development
 * build and is not signed in.
 *
 *   npm run store:app                                 phone, all screens, all languages (10 min)
 *   npm run store:app -- --lang de --screen press     one of them
 *   npm run store:app -- --device ipad                the tablet, landscape
 *
 *   ../react_Breezer/aso/shots/app/<device>/<lang>/<screen>.png
 */
import { execFile, execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { LANGS } from '../src/data/storeShots.ts';
import { NOW, SHOTS, world } from '../src/data/storeWorld.ts';

const run = promisify(execFile);
const BUNDLE = 'com.breezerapp.breezer';
const PORT = 8099;
const HOST = `http://localhost:${PORT}`;
const OUT = new URL('../../react_Breezer/aso/shots/app/', import.meta.url).pathname;
// Into the app's folder only at the end: Metro watches it, and a new file there refreshes the app.
const TMP = `${mkdtempSync(`${tmpdir()}/breezer-shots-`)}/`;
/** `shows`: how much of the screen's height the App Store and the Play image show (points). */
const DEVICES = {
  phone: { name: 'iPhone 17', shows: { iphone: 806, android: 789 } },
  ipad: { name: 'iPad Pro 11-inch (M4)', shows: { ipad: 756, tablet: 746 }, turned: true },
};

const arg = (name) => { const i = process.argv.indexOf(`--${name}`); return i === -1 ? null : process.argv[i + 1]; };
const deviceId = arg('device') ?? 'phone';
const device = DEVICES[deviceId];
const list = (value, all) => (value ? value.split(',') : all);
const langs = list(arg('lang'), LANGS);
const names = list(arg('screen'), Object.keys(SHOTS));

/** The languages of the website, which shows more screens than the stores. */
const SITE = ['en', 'de', 'sv'];

const queue = langs.flatMap((lang) => names.flatMap((name) => {
  const shot = SHOTS[name];
  if (shot.site && (deviceId !== 'phone' || !SITE.includes(lang))) return [];
  // A screen with something at its bottom is taken once per format, as high as that shows it.
  return shot.cut
    ? Object.entries(device.shows).map(([format, height]) => ({ lang, name: `${name}-${format}`, shot, height }))
    : [{ lang, name, shot }];
}));

const face = async (name, color) => sharp(Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="#${color}"/><text x="80" y="80" dy=".36em" font-family="Poppins, Helvetica" font-size="76" font-weight="500" fill="#161622" fill-opacity=".72" text-anchor="middle">${name[0]}</text></svg>`,
)).png().toBuffer();

const sim = (...args) => execFileSync('xcrun', ['simctl', ...args], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();

let at = 0;
let busy = false;
const started = Date.now();
const done = new Promise((resolve) => {
  createServer(async (req, res) => {
    const url = new URL(req.url, HOST);
    const send = (type, body) => { res.writeHead(200, { 'content-type': type }); res.end(body); };
    if (url.pathname === '/shirt.jpg') return send('image/jpeg', readFileSync(new URL('../src/assets/images/store/merch/shirt.jpg', import.meta.url)));
    if (url.pathname.startsWith('/face/')) {
      const [, , name, color] = url.pathname.split('/');
      return send('image/png', await face(decodeURIComponent(name), color.replace('.png', '')));
    }
    if (url.pathname === '/next') {
      const job = queue[at];
      if (!job) { send('application/json', 'null'); resolve(); return undefined; }
      const { shot } = job;
      return send('application/json', JSON.stringify({
        id: at, now: NOW, lang: job.lang, screen: shot.screen, quitting: !!shot.quitting, params: shot.params, with: shot.with, wait: shot.wait, height: job.height,
        ...world(HOST, job.lang, { quitting: !!shot.quitting, chat: shot.chat, plan: shot.plan }),
      }));
    }
    if (url.pathname === '/ready') {
      const job = queue[at];
      if (busy || Number(url.searchParams.get('id')) !== at) return send('text/plain', 'late');
      busy = true;
      mkdirSync(`${TMP}${job.lang}`, { recursive: true });
      const file = `${TMP}${job.lang}/${job.name}.png`;
      // Now and then simctl never comes back, while the next call works at once.
      for (let go = 1; ; go += 1) {
        try { await run('xcrun', ['simctl', 'io', device.name, 'screenshot', file], { timeout: 12000, killSignal: 'SIGKILL' }); break; } catch (error) { if (go === 4) throw error; }
      }
      // The app drew a tablet's screen on its side (app/store-shots.jsx).
      if (device.turned) await sharp(await sharp(file).rotate(270).png().toBuffer()).toFile(file);
      at += 1;
      busy = false;
      if (queue[at]?.lang !== job.lang) console.log(`  ${at}/${queue.length} ${job.lang} (${Math.round((Date.now() - started) / 1000)} s)`);
      return send('text/plain', 'ok');
    }
    res.writeHead(404); res.end();
    return undefined;
  }).listen(PORT);
});

try { sim('boot', device.name); } catch { /* already running */ }
sim('bootstatus', device.name);
try { sim('terminate', device.name, BUNDLE); } catch { /* not running */ }
const prefs = `${sim('get_app_container', device.name, BUNDLE, 'data')}/Library/Preferences/${BUNDLE}`;
const write = (...args) => sim('spawn', device.name, 'defaults', 'write', prefs, ...args);
const now = Date.now();
write('EXDevMenuIsOnboardingFinished', '-bool', 'YES');
write('expo.devlauncher.recentlyopenedapps', `<dict><key>http://localhost:8081</key><dict><key>url</key><string>http://localhost:8081</string><key>timestamp</key><integer>${now}</integer><key>isEASUpdate</key><false/><key>name</key><string>Breezer</string></dict></dict>`);
write('devRoute', '-string', '/store-shots');
write('devQuitting', '-string', '0');
write('devScroll', '-string', '0');
// Still pictures of things that move: the wave, the walk and the book stand where they end up.
sim('spawn', device.name, 'defaults', 'write', 'com.apple.Accessibility', 'ReduceMotionEnabled', '-bool', 'true');
sim('launch', device.name, BUNDLE);
await done;
sim('terminate', device.name, BUNDLE);
sim('spawn', device.name, 'defaults', 'write', 'com.apple.Accessibility', 'ReduceMotionEnabled', '-bool', 'false');
cpSync(TMP, `${OUT}${deviceId}`, { recursive: true });
rmSync(TMP, { recursive: true });
console.log(`${at} screens to ${OUT}${deviceId}`);
process.exit(0);
