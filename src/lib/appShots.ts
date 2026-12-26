import type { ImageMetadata } from 'astro';

/**
 * The app's own screens (scripts/site-shots.mjs), by language and name. A page in a language
 * without pictures of its own shows the English ones.
 */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/images/screens/app/**/*.webp', { eager: true });
const at = (path: string) => files[`../assets/images/screens/app/${path}.webp`]?.default;

export function appShot(lang: string, name: string): ImageMetadata {
  const file = at(`${lang}/${name}`) ?? at(`en/${name}`);
  if (!file) throw new Error(`No picture "${name}" of the app. Run \`npm run site:shots\`.`);
  return file;
}

/** The land behind the press button with nothing on it: no words, so there is only one. */
export const landShot = () => at('land') as ImageMetadata;
