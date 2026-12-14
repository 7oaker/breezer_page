/**
 * Apple's own Apple Watch frame for the store's widgets image, if it is on this machine.
 *
 * The frame comes from Apple Design Resources (developer.apple.com/design/resources,
 * "Apple Watch Series 11", PNG/Sport Band, 46mm Aluminum Jet Black + Sport Band Black,
 * Klaus, 14 December 2026), saved as .local/apple-watch-bezel.png. Its licence allows it in pictures of an app
 * that runs only on Apple systems, the watch app, and forbids passing it on or changing it.
 * So it is never committed (.local/ is ignored), never published (the store route exists on
 * the dev server only) and shown as delivered: upright, uncropped, only scaled.
 *
 * Without the file the store images fall back to the CSS watch (Watch3D).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The frame's size and the screen cutout inside it, in the PNG's pixels (46 mm: 416 x 496). */
export const BEZEL = { w: 560, h: 880, screen: { x: 72, y: 192, w: 416, h: 496 } } as const;

/** The frame as a data URL, or null when it is not on this machine. Read on every render, so
 *  a frame swapped in .local/ shows without restarting the dev server. */
export function appleWatchBezel(): string | null {
  const file = join(process.cwd(), '.local', 'apple-watch-bezel.png');
  return existsSync(file) ? `data:image/png;base64,${readFileSync(file).toString('base64')}` : null;
}
