import type { ImageMetadata } from 'astro';
import type { Lang } from '../i18n/routes';
import { appShot } from '../lib/appShots';

/**
 * The screens in the homepage's carousel, by the app's two modes, in the order somebody meets
 * them. The pictures are the app's own (scripts/site-shots.mjs), the words describe them for
 * people who cannot see them and for image search.
 */
type Words = Record<Lang, string>;

const TRACKING: Record<string, Words> = {
  press: { en: 'Breezer App: log a snus pouch with one tap', de: 'Breezer App: Snus mit einem Tipp eintragen', sv: 'Breezer-appen: logga en snus med ett tryck' },
  stats: { en: 'Breezer App: snus statistics by day, week, month and year', de: 'Breezer App: Snus-Statistik nach Tag, Woche, Monat und Jahr', sv: 'Breezer-appen: snusstatistik per dag, vecka, månad och år' },
  ranking: { en: 'Breezer App: ranking with friends', de: 'Breezer App: Rangliste mit Freunden', sv: 'Breezer-appen: topplista med vänner' },
  community: { en: 'Breezer App: community chat', de: 'Breezer App: Community-Chat', sv: 'Breezer-appen: chatten med andra snusare' },
  plan: { en: 'Breezer App: plan to cut down on snus step by step', de: 'Breezer App: Plan zum schrittweisen Reduzieren', sv: 'Breezer-appen: plan för att dra ner på snuset steg för steg' },
  streak: { en: 'Breezer App: tracking streak with freezes', de: 'Breezer App: Streak mit Freezes', sv: 'Breezer-appen: streak med frysningar' },
  games: { en: 'Breezer App: minigames', de: 'Breezer App: Minispiele', sv: 'Breezer-appen: minispel' },
  merch: { en: 'Breezer App: Breezer shirt giveaway', de: 'Breezer App: Verlosung von Breezer-Shirts', sv: 'Breezer-appen: utlottning av Breezer-tröjor' },
};

const QUITTING: Record<string, Words> = {
  quit: { en: 'Breezer quit mode: days snus free, money saved and time gained', de: 'Breezer Aufhören: snusfreie Tage, gespartes Geld und gewonnene Zeit', sv: 'Breezer sluta-läge: snusfria dagar, sparade pengar och vunnen tid' },
  journey: { en: 'Breezer quit mode: your way through the withdrawal, stop by stop', de: 'Breezer Aufhören: dein Weg durch den Entzug, Station für Station', sv: 'Breezer sluta-läge: din väg genom abstinensen, steg för steg' },
  craving: { en: 'Breezer quit mode: tools for getting through a craving', de: 'Breezer Aufhören: Hilfen gegen das Verlangen', sv: 'Breezer sluta-läge: hjälp när suget kommer' },
  health: { en: 'Breezer quit mode: how the cravings ease after quitting snus', de: 'Breezer Aufhören: wie das Verlangen nach dem Snus-Stopp nachlässt', sv: 'Breezer sluta-läge: så avtar suget efter snusstoppet' },
  reasons: { en: 'Breezer quit mode: a diary with your own reasons', de: 'Breezer Aufhören: ein Tagebuch mit deinen eigenen Gründen', sv: 'Breezer sluta-läge: en dagbok med dina egna skäl' },
  tips: { en: 'Breezer quit mode: what helped other people quit snus', de: 'Breezer Aufhören: was anderen beim Aufhören geholfen hat', sv: 'Breezer sluta-läge: vad som hjälpt andra att sluta snusa' },
  goals: { en: 'Breezer quit mode: achievements and your own goals', de: 'Breezer Aufhören: Erfolge und eigene Ziele', sv: 'Breezer sluta-läge: utmärkelser och egna mål' },
};

export interface Slide { src: ImageMetadata; alt: string }

const slides = (of: Record<string, Words>, lang: Lang): Slide[] =>
  Object.entries(of).map(([name, words]) => ({ src: appShot(lang, name), alt: words[lang] ?? words.en }));

export const trackingSlides = (lang: Lang) => slides(TRACKING, lang);
export const quittingSlides = (lang: Lang) => slides(QUITTING, lang);
