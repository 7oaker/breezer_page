/**
 * The made-up people and days in the app's screens on the store images and the website, as
 * scripts/capture-app.mjs hands them to the app (react_Breezer app/store-shots.jsx). One story:
 * Alex tracks with a limit of 7 and has taken 2, or has been free for 24 days; friends, squad
 * and chat are the ones in storeChat.ts. The figures match the widgets and watches on the same
 * images (2/7, 24 days, 60.8 €). No real user, and nobody's photo.
 *
 * No imports with values from Astro here: Node runs this file directly.
 */
import {
  CHAT_PEOPLE, CHAT_THREAD, MEMBER_LOCAL, QUIT_MESSAGE, SQUAD, SQUAD_ASK, SQUAD_CHEER_QUIT, SQUAD_CHEER_TRACK,
  SQUAD_MORNING, SQUAD_PEOPLE, SQUAD_PROUD, TRACK_MESSAGE, TRACK_REPLY,
} from './storeChat.ts';

/** A Sunday, so the week in the statistics is whole; no festival is near. */
export const NOW = '2026-11-22T09:41:00';

const DAY = 86400000;
const at = (minutesAgo: number) => new Date(Date.parse(NOW) - minutesAgo * 60000).toISOString();

/** The one goal of their own, what somebody would save up for. */
const GOAL: Record<string, string> = {
  en: 'Weekend trip', de: 'Städtetrip', it: 'Weekend al mare', pl: 'Weekend w górach', sv: 'Helgresa', no: 'Helgetur',
  cs: 'Víkend na horách', sk: 'Víkend v Tatrách', sl: 'Vikend na morju', hr: 'Vikend na moru', da: 'Weekendtur',
  fi: 'Tallinnan-reissu', hu: 'Hétvégi kirándulás',
};

/** The open page of the diary, in somebody's own words. */
const REASON: Record<string, string> = {
  en: 'Football with my daughter without a break after ten minutes.\n\nNo more trips to the petrol station at eleven.\nSleeping through again.',
  de: 'Fußball mit meiner Tochter, ohne Pause nach zehn Minuten.\n\nNie wieder um elf zur Tankstelle.\nWieder durchschlafen.',
  it: 'Giocare a calcio con mia figlia senza fermarmi dopo dieci minuti.\n\nBasta corse al distributore alle undici.\nDormire di nuovo tutta la notte.',
  pl: 'Pograć z córką w piłkę bez przerwy po dziesięciu minutach.\n\nKoniec z jeżdżeniem na stację o jedenastej.\nZnowu przespać całą noc.',
  sv: 'Spela fotboll med min dotter utan paus efter tio minuter.\n\nInga fler turer till macken klockan elva.\nSova hela natten igen.',
  no: 'Spille fotball med datteren min uten pause etter ti minutter.\n\nIkke flere turer til bensinstasjonen klokka elleve.\nSove hele natta igjen.',
  cs: 'Zahrát si s dcerou fotbal bez pauzy po deseti minutách.\n\nUž žádné cesty na benzinku v jedenáct večer.\nZase prospat celou noc.',
  sk: 'Zahrať si s dcérou futbal bez prestávky po desiatich minútach.\n\nUž žiadne cesty na benzínku o jedenástej.\nZnova prespať celú noc.',
  sl: 'Igrati nogomet s hčerko brez premora po desetih minutah.\n\nNič več voženj na bencinsko ob enajstih.\nSpet prespati celo noč.',
  hr: 'Igrati nogomet s kćeri bez pauze nakon deset minuta.\n\nNema više odlazaka na benzinsku u jedanaest.\nOpet prespavati cijelu noć.',
  da: 'Spille fodbold med min datter uden pause efter ti minutter.\n\nIkke flere ture til tanken klokken elleve.\nSove igennem igen.',
  fi: 'Pelata jalkapalloa tyttäreni kanssa ilman taukoa kymmenen minuutin jälkeen.\n\nEi enää reissuja huoltoasemalle yhdeltätoista.\nNukkua taas koko yö.',
  hu: 'Focizni a lányommal úgy, hogy tíz perc után nem kell megállnom.\n\nSoha többé benzinkút este tizenegykor.\nÚjra átaludni az éjszakát.',
};

const face = (host: string, name: string, color: string) => `${host}/face/${encodeURIComponent(name)}/${color.replace('#', '')}.png`;

/** Alex's friends on the board, the first two of them in the squad as well. */
const FRIENDS: [string, string, number, string][] = [
  ['Oskar', 'SE', 2871, '#85DBD8'], ['Lea', 'CH', 2390, '#7C67FE'], ['Kasper', 'DK', 2215, '#FDC584'],
  ['Tomasz', 'PL', 1987, '#68A3FE'], ['Giulia', 'IT', 1820, '#FD366E'], ['Mila', 'AT', 1644, '#FE9567'],
  ['Eetu', 'FI', 1502, '#85DBD8'], ['Sindre', 'NO', 1311, '#7C67FE'], ['Jan', 'DE', 1190, '#FDC584'],
  ['Petra', 'SI', 988, '#68A3FE'], ['Bence', 'HU', 903, '#FD366E'], ['Matěj', 'CZ', 775, '#FE9567'],
  ['Ivan', 'HR', 604, '#85DBD8'], ['Sofia', 'SE', 412, '#7C67FE'],
];

type Plan = { from: number; to: number; days: number };
type Said = { who: string; name: string; color: string; text: string; minutes: number; reactions?: [string, number, boolean?][] };

/** One room as rows of the app's two tables: messages, newest first, and reactions. */
function room(host: string, channel: string, lines: Said[]) {
  const messages = lines.map((l, i) => ({
    $id: `${channel}-${i}`, $createdAt: at(l.minutes), channelID_raw: channel, userID_raw: l.who, username: l.name,
    userAvatar: face(host, l.name, l.color), message: l.text, messageType: 'text',
  })).reverse();
  const reactions = lines.flatMap((l, i) => (l.reactions ?? []).flatMap(([emoji, count, mine]) =>
    Array.from({ length: count }, (_, n) => ({ messageId: `${channel}-${i}`, emoji, userId: mine && n === 0 ? 'demo' : `r${n}` }))));
  return { messages, reactions };
}

const SQUAD_ID = 'bngz';
/** No brand: a picture in a store names none. */
const HABIT = { pricePerPack: 5, snusPerPack: 20, snusBrandID: null };

/** What every screen gets: who Alex is, the friends, the squad and the rooms. */
export function world(host: string, lang: string, { quitting = false, chat = 'quit' as 'quit' | 'track', plan = null as Plan | null } = {}) {
  const [localName, localCountry] = MEMBER_LOCAL[lang] ?? MEMBER_LOCAL.en;
  const own = { who: 'demo', name: 'Alex', color: '#FE9567' };
  const squadLines: Said[] = [
    { who: 'lea', ...SQUAD_PEOPLE.lea, text: SQUAD_MORNING[lang], minutes: 41, reactions: [['👋', 4]] },
    { who: 'oskar', ...SQUAD_PEOPLE.oskar, text: SQUAD_ASK[lang], minutes: 26, reactions: [['👍', 3]] },
    chat === 'quit'
      ? { who: 'local', name: localName, color: SQUAD_PEOPLE.local.color, text: QUIT_MESSAGE[lang], minutes: 18, reactions: [['🔥', 6, true], ['🎉', 4]] }
      : { who: 'local', name: localName, color: SQUAD_PEOPLE.local.color, text: TRACK_MESSAGE[lang], minutes: 18, reactions: [['🔥', 5, true], ['👍', 2]] },
    chat === 'quit'
      ? { who: 'mila', ...SQUAD_PEOPLE.mila, text: `@${localName} ${SQUAD_CHEER_QUIT[lang]}`, minutes: 9, reactions: [['👍', 2]] }
      : { who: 'mila', ...SQUAD_PEOPLE.mila, text: `@${localName} ${SQUAD_CHEER_TRACK[lang]}`, minutes: 9, reactions: [['😂', 2]] },
    { ...own, text: chat === 'quit' ? SQUAD_PROUD[lang] : TRACK_REPLY[lang], minutes: 3, reactions: [['🎉', 2]] },
  ];
  const words = CHAT_THREAD[lang];
  const quitLines: Said[] = [
    { who: 'lena', ...CHAT_PEOPLE.lena, text: words.lena, minutes: 21, reactions: [['💪', 3]] },
    { who: 'marek', ...CHAT_PEOPLE.marek, text: `@Lena ${words.marek}`, minutes: 14, reactions: [['👍', 4, true]] },
    { who: 'sofia', ...CHAT_PEOPLE.sofia, text: words.sofia, minutes: 9, reactions: [['🔥', 2]] },
    { ...own, text: words.alex, minutes: 2, reactions: [['🔥', 1]] },
  ];
  const squadRoom = room(host, SQUAD_ID, squadLines);
  const quitRoom = room(host, 'quitters', quitLines);
  const channel = { $id: SQUAD_ID, name: SQUAD.name, tag: SQUAD.tag, type: 'squad', isActive: true, __synthetic: true };
  const members = [['Alex', 'AT', 3632], [localName, localCountry, 3104], ...FRIENDS.slice(0, 3)] as [string, string, number][];
  return {
    world: {
      user: {
        username: 'Alex', Country: 'AT', avatar: face(host, 'Alex', '#FE9567'), score: 3632, breeze: 1840, streak: 64, streakFreezes: 2,
        squadId: SQUAD_ID, $createdAt: new Date(Date.parse(NOW) - 420 * DAY).toISOString(),
      },
      habit: quitting ? { dailyLimit: 10, ...HABIT } : { dailyLimit: 7, ...HABIT },
      friends: FRIENDS.map(([username, Country, score, color], i) => ({
        $id: `f${i}`, username, Country, score, avatar: face(host, username, color), streak: 60 - i * 3, breeze: 1500 - i * 80, quitting: false,
      })),
      activity: [[0, 12], [2, 34], [5, 58], [1, 83]].map(([i, minutes]) => ({
        $id: `a${i}`, amount: 1, timestamp: at(minutes), snusTypeID: { product_name: 'Normal' }, userID_raw: `f${i}`,
        userID: { $id: `f${i}`, username: FRIENDS[i][0], avatar: face(host, FRIENDS[i][0], FRIENDS[i][3]) },
      })),
      squad: {
        squad: { $id: SQUAD_ID, name: SQUAD.name, tag: SQUAD.tag, ownerId: 'demo', memberCount: 7, totalScore: 14212, isActive: true, reconciledAt: NOW },
        squadChannel: channel, isSquadOwner: true, squadLoading: false,
      },
      app: {
        chatChannels: [{ $id: 'global', name: 'Global', type: 'normal_usage' }, { $id: 'quitters', name: 'Global', type: 'quitters' }],
        selectedChatChannelId: quitting ? 'quitters' : SQUAD_ID,
      },
      // 24 days, 7 hours, 12 minutes: 243 pouches and 60.8 € (computeQuittingSavings).
      quitMs: 24 * DAY + 7 * 3600000 + 12 * 60000 + 40000,
    },
    tables: {
      chatMessagesCollectionId: [...squadRoom.messages, ...quitRoom.messages],
      chatReactionsCollectionId: [...squadRoom.reactions, ...quitRoom.reactions],
      promotionsCollectionId: [{
        $id: 'shirt', Type: 'Lottery', Title: 'Breezer Shirt', ImageUrl: `${host}/shirt.jpg`, isActive: true, ProOnly: false,
        Start: new Date(Date.parse(NOW) - 9 * DAY).toISOString(), End: new Date(Date.parse(NOW) + 5 * DAY + 3.5 * 3600000).toISOString(),
      }],
      lotteryEntriesCollectionId: Array.from({ length: 128 }, (_, i) => ({ $id: `e${i}`, promotionId: 'shirt', userId: `p${i}` })),
      userCollectionId: members.map(([username, Country, score], i) => ({ $id: i ? `m${i}` : 'demo', username, Country, score, squadId: SQUAD_ID })),
    },
    goals: quitting ? [{ title: GOAL[lang], type: 'money', target: 100 }] : [],
    reasons: quitting ? [{ text: REASON[lang], days: 25 }, { text: REASON[lang].split('\n').pop(), days: 9 }] : [],
    urges: quitting
      ? [3, 27, 52, 99, 124, 170, 196, 244, 290, 340, 366, 402, 418, 437, 455, 470, 481, 500, 519].map((ago, i) => ({
        ago, kind: 'urge', outcome: 'resisted', intensity: Math.min(5, 2 + Math.floor(i / 5)), intensityAfter: 1, tool: 'breathing',
      }))
      : [],
    plan: quitting ? null : plan,
    day: { count: 2, minutesAgo: 20, least: 4, spread: 5 },
  };
}

/**
 * The screens there are pictures of. `chat`: on the track page the room speaks about limits.
 * `cut`: a screen with something at its bottom, taken as high as the image shows the phone.
 * `site`: only for the website, in the languages it has.
 */
export interface Shot { screen: string; quitting?: boolean; chat?: 'quit' | 'track'; params?: Record<string, string>; wait?: number; cut?: boolean; plan?: Plan; with?: Record<string, string>; site?: boolean }
export const SHOTS: Record<string, Shot> = {
  press: { screen: 'home' },
  stats: { screen: 'stats' },
  quit: { screen: 'home', quitting: true },
  community: { screen: 'chat', cut: true },
  'community-track': { screen: 'chat', chat: 'track', cut: true },
  chat: { screen: 'chat', quitting: true, cut: true },
  ranking: { screen: 'explore' },
  journey: { screen: 'journey', quitting: true, wait: 4000 },
  health: { screen: 'health', quitting: true, wait: 4500 },
  goals: { screen: 'goals', quitting: true },
  reasons: { screen: 'reasons', quitting: true, wait: 3500 },
  games: { screen: 'games' },
  merch: { screen: 'lottery', params: { id: 'shirt' } },
  craving: { screen: 'urge', quitting: true, params: { own: '1', u: 'tool', i: '4' } },
  wave: { screen: 'urge', quitting: true, params: { own: '1', u: 'intensity', i: '4' }, site: true },
  tips: { screen: 'tips', quitting: true, site: true },
  plan: { screen: 'reduce', plan: { from: 11, to: 4, days: 16 }, site: true },
  streak: { screen: 'streak', site: true },
  // For the homepage's phones that answer (components/home/Live*.astro).
  land: { screen: 'land', site: true },
  'stats-day': { screen: 'stats', with: { period: 'Day' }, site: true },
  'stats-month': { screen: 'stats', with: { period: 'Month' }, site: true },
  'stats-year': { screen: 'stats', with: { period: 'Year' }, site: true },
};
