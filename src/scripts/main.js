import Swiper from 'swiper';
import { Navigation, Autoplay } from 'swiper/modules';
// PostHog, deliberately outside the consent gate below: it runs cookieless and writes
// nothing to the device, so ePrivacy consent is not engaged. Google Analytics does set
// cookies and therefore stays gated. See src/scripts/analytics.js.
import './analytics.js';

/**
 * Cookie consent (DSGVO/GDPR-style opt-in) for Google Analytics.
 * - No analytics script is loaded until user explicitly enables Analytics.
 * - Consent is stored in a first-party cookie (essential cookie).
 * - A "Cookie settings" footer link (data-cookie-settings) re-opens settings.
 * - Does NOT gate PostHog, which is cookieless and consent-exempt.
 */
const BREEZER_GA_MEASUREMENT_ID = 'G-F1DFG9VDZQ';
const BREEZER_COOKIE_CONSENT_KEY = 'breezer_cookie_consent_v1';

/**
 * Which locale this page is in, for the strings this script renders itself.
 * Derived from <html lang> with the URL prefix as a fallback, so a language
 * added to the site does not need a branch here. Unknown locales fall back to
 * English rather than showing a key.
 */
function breezerPageLocale() {
  const lang = (document.documentElement.lang || '').toLowerCase();
  const known = Object.keys(BREEZER_UI);
  const byLang = known.filter((code) => lang.indexOf(code) === 0)[0];
  if (byLang) return byLang;
  const seg = window.location.pathname.replace(/\/index\.html$/i, '/').split('/')[1];
  return known.indexOf(seg) !== -1 ? seg : 'en';
}

function breezerPrivacyPolicyUrl() {
  return '/privacy-policy-website';
}

const BREEZER_UI = {
  en: {
    cookiesTitle: 'Cookies & privacy',
    cookiesIntro:
      'We use <strong>essential storage</strong> for basic functionality (theme, language preference when you choose it) and, with your permission, <strong>Google Analytics</strong> to measure website usage and improve the site. We also use <strong>PostHog</strong>, which runs without cookies and stores nothing on your device.',
    cookiesHint:
      'You can change your choice anytime via <strong>Cookie settings</strong> in the footer.',
    learnMore: 'Learn more',
    acceptAnalytics: 'Accept analytics',
    reject: 'Reject',
    customize: 'Customize',
    essential: 'Essential',
    essentialHint:
      'Required for basic functionality and preferences (theme, language when selected).',
    alwaysOn: 'Always on',
    analytics: 'Analytics',
    analyticsHint: 'Google Analytics to understand usage and improve the website. Sets cookies.',
    enable: 'Enable',
    saveSelection: 'Save selection',
    cookieSettings: 'Cookie settings',
    cookieSettingsIntro:
      'Choose whether we may use Google Analytics. Essential storage (theme, language when you select it) and our cookieless analytics are always active.',
    close: 'Close',
    rejectAnalytics: 'Reject analytics',
    save: 'Save',
    formSending: 'Sending…',
    formSuccess: 'Thank you for reaching out! We will get back to you soon.',
    formError: 'Something went wrong. Please try again later.',
  },
  de: {
    cookiesTitle: 'Cookies & Datenschutz',
    cookiesIntro:
      'Wir nutzen <strong>essenzielle Speicherung</strong> für Grundfunktionen (Theme, Sprache wenn du sie wählst) und mit deiner Zustimmung <strong>Google Analytics</strong>, um die Website-Nutzung zu messen und die Seite zu verbessern. Zusätzlich nutzen wir <strong>PostHog</strong>, das ohne Cookies läuft und nichts auf deinem Gerät speichert.',
    cookiesHint:
      'Du kannst deine Wahl jederzeit über <strong>Cookie-Einstellungen</strong> im Footer ändern.',
    learnMore: 'Mehr erfahren',
    acceptAnalytics: 'Analytics akzeptieren',
    reject: 'Ablehnen',
    customize: 'Anpassen',
    essential: 'Essenziell',
    essentialHint:
      'Erforderlich für Grundfunktionen und Einstellungen (Theme, Sprache bei Auswahl).',
    alwaysOn: 'Immer aktiv',
    analytics: 'Analytics',
    analyticsHint:
      'Google Analytics, um die Nutzung zu verstehen und die Website zu verbessern. Setzt Cookies.',
    enable: 'Aktivieren',
    saveSelection: 'Auswahl speichern',
    cookieSettings: 'Cookie-Einstellungen',
    cookieSettingsIntro:
      'Wähle, ob wir Google Analytics nutzen dürfen. Essenzielle Speicherung (Theme, Sprache bei Auswahl) und unsere cookielose Analyse sind immer aktiv.',
    close: 'Schließen',
    rejectAnalytics: 'Analytics ablehnen',
    save: 'Speichern',
    formSending: 'Wird gesendet…',
    formSuccess: 'Danke für deine Nachricht! Wir melden uns bald bei dir.',
    formError: 'Etwas ist schiefgelaufen. Bitte versuche es später erneut.',
  },
  sv: {
    cookiesTitle: 'Cookies och integritet',
    cookiesIntro:
      'Vi använder <strong>nödvändig lagring</strong> för grundfunktioner (tema och språkval när du gör ett) och, med ditt samtycke, <strong>Google Analytics</strong> för att mäta användningen och förbättra webbplatsen. Vi använder även <strong>PostHog</strong>, som körs utan cookies och inte lagrar något på din enhet.',
    cookiesHint:
      'Du kan ändra ditt val när som helst via <strong>Cookieinställningar</strong> i sidfoten.',
    learnMore: 'Läs mer',
    acceptAnalytics: 'Acceptera analys',
    reject: 'Neka',
    customize: 'Anpassa',
    essential: 'Nödvändiga',
    essentialHint: 'Krävs för grundfunktioner och inställningar (tema och språk när du valt ett).',
    alwaysOn: 'Alltid på',
    analytics: 'Analys',
    analyticsHint:
      'Google Analytics för att förstå användningen och förbättra webbplatsen. Sätter cookies.',
    enable: 'Aktivera',
    saveSelection: 'Spara val',
    cookieSettings: 'Cookieinställningar',
    cookieSettingsIntro:
      'Välj om vi får använda Google Analytics. Nödvändig lagring (tema och språk när du valt ett) och vår cookiefria analys är alltid aktiva.',
    close: 'Stäng',
    rejectAnalytics: 'Neka analys',
    save: 'Spara',
    formSending: 'Skickar…',
    formSuccess: 'Tack för att du hörde av dig! Vi återkommer snart.',
    formError: 'Något gick fel. Försök igen senare.',
  },
};

function breezerUi(key) {
  return BREEZER_UI[breezerPageLocale()][key];
}
const BREEZER_COOKIE_CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // 12 months

function breezerParseJson(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function breezerGetCookie(name) {
  const cookies = document.cookie ? document.cookie.split('; ') : [];
  for (const c of cookies) {
    const idx = c.indexOf('=');
    if (idx === -1) continue;
    const k = decodeURIComponent(c.slice(0, idx));
    if (k !== name) continue;
    return decodeURIComponent(c.slice(idx + 1));
  }
  return null;
}

function breezerSetCookie(name, value, maxAgeSeconds) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax${secure}`;
}

function breezerGetConsent() {
  // Migration (one-time): if old localStorage consent exists, move it to cookie.
  const legacyRaw = localStorage.getItem(BREEZER_COOKIE_CONSENT_KEY);
  if (legacyRaw && !breezerGetCookie(BREEZER_COOKIE_CONSENT_KEY)) {
    const legacyParsed = breezerParseJson(legacyRaw);
    if (legacyParsed && typeof legacyParsed === 'object') {
      const migrated = {
        analytics: Boolean(legacyParsed.analytics),
        updatedAt: legacyParsed.updatedAt || null,
        version: legacyParsed.version || 1,
      };
      breezerSetCookie(
        BREEZER_COOKIE_CONSENT_KEY,
        JSON.stringify(migrated),
        BREEZER_COOKIE_CONSENT_MAX_AGE_SECONDS
      );
    }
    localStorage.removeItem(BREEZER_COOKIE_CONSENT_KEY);
  }

  const raw = breezerGetCookie(BREEZER_COOKIE_CONSENT_KEY);
  const parsed = raw ? breezerParseJson(raw) : null;
  if (!parsed || typeof parsed !== 'object') return null;
  return {
    analytics: Boolean(parsed.analytics),
    updatedAt: parsed.updatedAt || null,
    version: parsed.version || 1,
  };
}

function breezerSetConsent(next) {
  const payload = {
    analytics: Boolean(next.analytics),
    version: 1,
    updatedAt: new Date().toISOString(),
  };
  breezerSetCookie(
    BREEZER_COOKIE_CONSENT_KEY,
    JSON.stringify(payload),
    BREEZER_COOKIE_CONSENT_MAX_AGE_SECONDS
  );
  return payload;
}

function breezerDeleteCookie(name) {
  // Expire cookie for current path and root path; best-effort only.
  document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
  document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax; domain=${location.hostname}`;
}

function breezerDisableGoogleAnalytics() {
  window[`ga-disable-${BREEZER_GA_MEASUREMENT_ID}`] = true;
  breezerDeleteCookie('_ga');
  // GA4 property cookies are usually _ga_<container-id>
  document.cookie
    .split(';')
    .map((c) => c.trim().split('=')[0])
    .filter((n) => n.startsWith('_ga_'))
    .forEach((n) => breezerDeleteCookie(n));
}

function breezerEnsureGtagStub() {
  if (window.dataLayer && typeof window.gtag === 'function') return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  // Default: deny everything until explicit opt-in.
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'granted',
    wait_for_update: 500,
  });
}

function breezerLoadGoogleAnalytics() {
  if (window[`ga-disable-${BREEZER_GA_MEASUREMENT_ID}`]) return;
  if (document.getElementById('breezer-ga-gtag')) return;

  breezerEnsureGtagStub();
  window.gtag('consent', 'update', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  const script = document.createElement('script');
  script.async = true;
  script.id = 'breezer-ga-gtag';
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(BREEZER_GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  window.gtag('config', BREEZER_GA_MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    send_page_view: true,
  });
}

function breezerApplyConsent(consent) {
  if (!consent || !consent.analytics) {
    breezerDisableGoogleAnalytics();
    return;
  }
  // Re-enable GA if previously disabled in this session.
  window[`ga-disable-${BREEZER_GA_MEASUREMENT_ID}`] = false;
  breezerLoadGoogleAnalytics();
}

function breezerCreateCookieBanner() {
  const wrapper = document.createElement('div');
  wrapper.id = 'breezer-cookie-banner';
  // pointer-events-none auf dem Wrapper, -auto auf der Box darin: der Wrapper spannt
  // sich ueber die volle Breite, die sichtbare Box ist aber nur max-w-4xl und zentriert.
  // Ohne das faengt der unsichtbare Bereich links und rechts daneben jeden Klick ab,
  // unter anderem auf die Store-Buttons im Hero.
  wrapper.className =
    'pointer-events-none fixed inset-x-0 bottom-0 z-[9999] p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:p-6 sm:pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]';

  wrapper.innerHTML = `
    <div class="pointer-events-auto mx-auto max-w-4xl rounded-xl border border-stroke bg-white/95 shadow-card backdrop-blur dark:border-stroke-dark dark:bg-[#15182B]/95 dark:shadow-card-dark">
      <div class="p-4 sm:p-6">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div class="max-w-2xl">
            <h2 class="text-base font-semibold text-black dark:text-white">${breezerUi('cookiesTitle')}</h2>
            <p class="mt-2 text-sm text-body dark:text-white/70">
              ${breezerUi('cookiesIntro')}
            </p>
            <p class="mt-2 text-xs text-body dark:text-white/60">
              ${breezerUi('cookiesHint')}
            </p>
            <a href="${breezerPrivacyPolicyUrl()}" class="mt-2 inline-block text-sm text-primary underline underline-offset-2">${breezerUi('learnMore')}</a>
          </div>

          <div class="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[220px]">
            <button type="button" data-cc-accept class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-opacity-90">
              ${breezerUi('acceptAnalytics')}
            </button>
            <button type="button" data-cc-reject class="rounded-md border border-stroke bg-white px-4 py-2 text-sm font-medium text-black hover:bg-gray dark:border-stroke-dark dark:bg-black dark:text-white">
              ${breezerUi('reject')}
            </button>
            <button type="button" data-cc-customize class="rounded-md px-4 py-2 text-sm font-medium text-primary hover:underline">
              ${breezerUi('customize')}
            </button>
          </div>
        </div>

        <div data-cc-panel class="mt-5 hidden border-t border-stroke pt-5 dark:border-stroke-dark">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-sm font-medium text-black dark:text-white">${breezerUi('essential')}</p>
              <p class="mt-1 text-xs text-body dark:text-white/60">${breezerUi('essentialHint')}</p>
            </div>
            <span class="text-xs font-semibold text-body dark:text-white/60">${breezerUi('alwaysOn')}</span>
          </div>

          <div class="mt-4 flex items-start justify-between gap-4">
            <div>
              <p class="text-sm font-medium text-black dark:text-white">${breezerUi('analytics')}</p>
              <p class="mt-1 text-xs text-body dark:text-white/60">${breezerUi('analyticsHint')}</p>
            </div>
            <label class="flex items-center gap-2">
              <input data-cc-analytics type="checkbox" class="h-4 w-4 accent-primary" />
              <span class="text-sm text-body dark:text-white/70">${breezerUi('enable')}</span>
            </label>
          </div>

          <div class="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button type="button" data-cc-save class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-opacity-90">
              ${breezerUi('saveSelection')}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const panel = wrapper.querySelector('[data-cc-panel]');
  const analyticsToggle = wrapper.querySelector('[data-cc-analytics]');

  const openCustomize = () => {
    panel.classList.remove('hidden');
    const existing = breezerGetConsent();
    analyticsToggle.checked = Boolean(existing?.analytics);
  };

  wrapper.querySelector('[data-cc-customize]').addEventListener('click', openCustomize);
  wrapper.querySelector('[data-cc-accept]').addEventListener('click', () => {
    const consent = breezerSetConsent({ analytics: true });
    breezerApplyConsent(consent);
    wrapper.remove();
  });
  wrapper.querySelector('[data-cc-reject]').addEventListener('click', () => {
    const consent = breezerSetConsent({ analytics: false });
    breezerApplyConsent(consent);
    wrapper.remove();
  });
  wrapper.querySelector('[data-cc-save]').addEventListener('click', () => {
    const consent = breezerSetConsent({ analytics: analyticsToggle.checked });
    breezerApplyConsent(consent);
    wrapper.remove();
  });

  return wrapper;
}

function breezerOpenCookieSettingsModal() {
  const existing = breezerGetConsent() || { analytics: false };

  const overlay = document.createElement('div');
  overlay.id = 'breezer-cookie-settings';
  overlay.className = 'fixed inset-0 z-[9999] flex items-end justify-center p-4 sm:items-center';
  overlay.innerHTML = `
    <div class="absolute inset-0 bg-black/50"></div>
    <div class="relative w-full max-w-xl rounded-xl border border-stroke bg-white shadow-card dark:border-stroke-dark dark:bg-[#15182B] dark:shadow-card-dark">
      <div class="p-5 sm:p-6">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 class="text-base font-semibold text-black dark:text-white">${breezerUi('cookieSettings')}</h2>
            <p class="mt-2 text-sm text-body dark:text-white/70">
              ${breezerUi('cookieSettingsIntro')}
            </p>
          </div>
          <button type="button" data-cc-close class="rounded-md px-2 py-1 text-sm text-body hover:text-black dark:text-white/70 dark:hover:text-white" aria-label="${breezerUi('close')}">
            ${breezerUi('close')}
          </button>
        </div>

        <div class="mt-5 space-y-4 border-t border-stroke pt-5 dark:border-stroke-dark">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-sm font-medium text-black dark:text-white">${breezerUi('essential')}</p>
              <p class="mt-1 text-xs text-body dark:text-white/60">${breezerUi('essentialHint')}</p>
            </div>
            <span class="text-xs font-semibold text-body dark:text-white/60">${breezerUi('alwaysOn')}</span>
          </div>

          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-sm font-medium text-black dark:text-white">${breezerUi('analytics')}</p>
              <p class="mt-1 text-xs text-body dark:text-white/60">${breezerUi('analyticsHint')}</p>
            </div>
            <label class="flex items-center gap-2">
              <input data-cc-analytics type="checkbox" class="h-4 w-4 accent-primary" />
              <span class="text-sm text-body dark:text-white/70">${breezerUi('enable')}</span>
            </label>
          </div>
        </div>

        <div class="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button type="button" data-cc-reject class="rounded-md border border-stroke bg-white px-4 py-2 text-sm font-medium text-black hover:bg-gray dark:border-stroke-dark dark:bg-black dark:text-white">
            ${breezerUi('rejectAnalytics')}
          </button>
          <button type="button" data-cc-save class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-opacity-90">
            ${breezerUi('save')}
          </button>
        </div>
      </div>
    </div>
  `;

  const checkbox = overlay.querySelector('[data-cc-analytics]');
  checkbox.checked = Boolean(existing.analytics);

  const close = () => overlay.remove();

  overlay.querySelector('[data-cc-close]').addEventListener('click', close);
  overlay.querySelector('[data-cc-reject]').addEventListener('click', () => {
    const consent = breezerSetConsent({ analytics: false });
    breezerApplyConsent(consent);
    close();
  });
  overlay.querySelector('[data-cc-save]').addEventListener('click', () => {
    const consent = breezerSetConsent({ analytics: checkbox.checked });
    breezerApplyConsent(consent);
    close();
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay.querySelector('.absolute')) close();
  });

  document.body.appendChild(overlay);
}

function breezerInitCookieConsent() {
  // Ensure a safe default in case any Google tag code is added later.
  breezerEnsureGtagStub();

  const existing = breezerGetConsent();
  if (existing) {
    breezerApplyConsent(existing);
  } else {
    document.body.appendChild(breezerCreateCookieBanner());
  }

  // Footer link handler(s)
  document.querySelectorAll('[data-cookie-settings]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      breezerOpenCookieSettingsModal();
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', breezerInitCookieConsent);
} else {
  breezerInitCookieConsent();
}

/**
 * Reveal-on-scroll for `.wow` elements. Replaces wow.js (unmaintained since
 * 2016, no ESM build) with ~15 lines of IntersectionObserver, and — unlike
 * wow.js — honours prefers-reduced-motion instead of animating regardless.
 */
function breezerInitReveal() {
  const els = document.querySelectorAll('.wow');
  if (!els.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('animated'));
    return;
  }

  els.forEach((el) => {
    el.style.visibility = 'hidden';
  });

  // A grid of cards reads better arriving one after the other than all at once.
  // The delay is written here rather than authored per card so adding a post
  // never means renumbering the markup.
  const STAGGER_MS = 70;
  const STAGGER_MAX = 6;
  document.querySelectorAll('[data-reveal-stagger]').forEach((group) => {
    [...group.children].forEach((child, i) => {
      if (!child.classList.contains('wow')) return;
      child.dataset.wowDelay = `${Math.min(i, STAGGER_MAX) * STAGGER_MS}ms`;
    });
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = el.dataset.wowDelay;
        if (delay) el.style.animationDelay = delay;
        el.style.visibility = 'visible';
        el.classList.add('animated');
        io.unobserve(el);
      });
    },
    { rootMargin: '0px 0px -50px 0px' }
  );

  els.forEach((el) => io.observe(el));
}

breezerInitReveal();

/**
 * Reading progress for article pages. Measures the <article> element, not the
 * document, so the site header and footer don't count as unread and leave the
 * bar short of the end. Everything inside <article> counts, FAQ and CTA
 * included — the bar tracks the page, not just the prose.
 */
function breezerInitReadingProgress() {
  const bar = document.getElementById('readingProgress');
  const article = document.querySelector('article');
  if (!bar || !article) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const start = article.offsetTop;
    const distance = article.offsetHeight - window.innerHeight;
    // An article shorter than the viewport has no progress to report. A full bar
    // would claim the reader finished something they have not started.
    if (distance <= 0) {
      bar.style.transform = 'scaleX(0)';
      return;
    }
    const progress = (window.scrollY - start) / distance;
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

breezerInitReadingProgress();

/**
 * FAQ-Akkordeon auf der Startseite.
 *
 * Markup (.faq / .faq-btn / .faq-content) und CSS (.faq.active .faq-content) waren
 * immer vorhanden, das dazugehoerige Script hat das Template nie mitgeliefert. Dadurch
 * liess sich nur das erste Element oeffnen, weil dort `active` fest im HTML steht.
 *
 * Delegiert auf document, damit die Anzahl der Fragen egal ist. Mehrere Antworten
 * duerfen gleichzeitig offen sein: bei FAQs ist es aergerlich, wenn das Lesen der
 * naechsten Frage die vorherige wieder zuklappt.
 */
function breezerInitFaq() {
  const items = document.querySelectorAll('.faq');
  if (!items.length) return;

  items.forEach((item) => {
    const btn = item.querySelector('.faq-btn');
    if (btn) btn.setAttribute('aria-expanded', item.classList.contains('active') ? 'true' : 'false');
  });

  document.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('.faq-btn') : null;
    if (!btn) return;
    const item = btn.closest('.faq');
    if (!item) return;
    const isOpen = item.classList.toggle('active');
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
}

breezerInitFaq();

/**
 * The app screenshots carousels, one per mode, behind the Tracking / Quitting
 * filter above them.
 *
 * One instance per `.mySwiper` element, with the nav buttons looked up inside
 * that element: the old document-wide `'.swiper-button-next'` selector would
 * hand both carousels the same pair of arrows, so the hidden one would move
 * whenever the visible one did.
 *
 * Each carousel rotates by itself until the visitor takes it over, the same
 * bargain the stats screen's period selector makes (`src/scripts/stats-phone.js`).
 * Standing still, it showed three of eleven screenshots to everybody who never
 * reached for an arrow.
 */
const screenSwipers = new Map();

/**
 * How long a screenshot holds before the carousel moves on by itself. Long
 * enough to look at one, short enough that the movement is noticed rather than
 * waited for: at 3 slides per view, a round through the eleven tracking screens
 * takes about three quarters of a minute.
 */
const SCREENS_AUTOPLAY_MS = 4000;

const screensReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const el of document.querySelectorAll('.mySwiper')) {
  screenSwipers.set(
    el,
    new Swiper(el, {
      modules: [Navigation, Autoplay],
      slidesPerView: 1,
      spaceBetween: 30,
      grabCursor: true,
      navigation: {
        nextEl: el.querySelector('.swiper-button-next'),
        prevEl: el.querySelector('.swiper-button-prev'),
      },
      loop: true,
      breakpoints: {
        // when window width is >= 640px
        768: {
          slidesPerView: 3,
          spaceBetween: 40,
        },
      },
      // The glide is the point of rotating at all, so it gets twice Swiper's
      // default 300ms: the highlight on the middle slide cross-fades over 450ms
      // (`.swiper-slide-next` in style.css) and a 300ms jump arrives before it.
      // Arrow clicks travel at the same speed, which is the nicer half of it.
      speed: 600,
      autoplay: {
        // `enabled` rather than leaving the parameter out: it is the documented
        // off switch, and Swiper's own merge expects a module object with it.
        enabled: !screensReduced,
        delay: SCREENS_AUTOPLAY_MS,
        disableOnInteraction: true,
        pauseOnMouseEnter: true,
      },
    }),
  );
}

/**
 * What starts and stops the rotation, one entry per carousel, keyed by element
 * so the Tracking / Quitting filter below can reach it.
 *
 * Swiper's own `disableOnInteraction` stops the instance but does not remember
 * having done so, and this gate calls `start()` again every time the section
 * comes back on screen. So the visitor's takeover is held here instead.
 */
const screenAutoplay = new Map();

function breezerInitScreenAutoplay() {
  if (screensReduced) return;

  for (const [el, swiper] of screenSwipers) {
    if (!swiper.autoplay) continue;

    // Both carousels are built at load and one of them sits in a `hidden`
    // panel, where every slide measures zero wide and nobody is looking.
    const panel = el.closest('[data-screens-panel]');
    let taken = false;
    let onScreen = !('IntersectionObserver' in window);

    const take = () => {
      taken = true;
      swiper.autoplay.stop();
    };

    // A finger or a mouse on the slides, a click on an arrow, or the keyboard
    // arriving at one: all of them are somebody deciding to steer.
    swiper.on('touchStart', take);
    el.querySelectorAll('.swiper-button-prev, .swiper-button-next').forEach((button) => {
      button.addEventListener('click', take);
    });
    el.addEventListener('focusin', take);

    function sync() {
      const run = onScreen && !document.hidden && !taken && !(panel && panel.hidden);
      // `stop()` rather than `pause()`: pausing leaves the requestAnimationFrame
      // loop that counts the delay down running, and nothing on this page runs
      // per frame while it is off screen.
      if (run) {
        if (!swiper.autoplay.running) swiper.autoplay.start();
      } else if (swiper.autoplay.running) {
        swiper.autoplay.stop();
      }
    }

    screenAutoplay.set(el, sync);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          onScreen = entries.some((entry) => entry.isIntersecting);
          sync();
        },
        { threshold: 0.3 },
      );
      io.observe(el);
    }

    document.addEventListener('visibilitychange', sync);
    // Swiper starts autoplay at init; this is what takes it back down until the
    // carousel is actually in front of somebody.
    sync();
  }
}

breezerInitScreenAutoplay();

/**
 * The Tracking / Quitting filter.
 *
 * A Swiper initialised inside a hidden panel measures every slide as zero wide,
 * because `hidden` is `display: none` and there is nothing to measure. That is
 * why each panel's instance is updated when its tab is opened rather than at
 * init: the first measurement that matters is the one taken while the panel is
 * on screen. Nothing here runs if the tablist is absent, so every page but the
 * homepage skips it.
 */
function breezerInitScreenTabs() {
  const tabs = Array.from(document.querySelectorAll('[data-screens-tab]'));
  if (tabs.length === 0) return;

  const panelFor = (tab) => document.getElementById(tab.getAttribute('aria-controls'));

  const select = (tab, { focus = false } = {}) => {
    for (const other of tabs) {
      const isTarget = other === tab;
      other.setAttribute('aria-selected', isTarget ? 'true' : 'false');
      // Roving tabindex: one stop for the whole group, arrows move within it.
      other.tabIndex = isTarget ? 0 : -1;
      const panel = panelFor(other);
      if (panel) panel.hidden = !isTarget;
    }

    const panel = panelFor(tab);
    const swiper = panel && screenSwipers.get(panel.querySelector('.mySwiper'));
    if (swiper) swiper.update();
    // Both, not just the one opening: the other has just been hidden and has to
    // stop rotating into a panel nobody can see.
    screenAutoplay.forEach((sync) => sync());
    if (focus) tab.focus();
  };

  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (step === 0) return;
      e.preventDefault();
      select(tabs[(i + step + tabs.length) % tabs.length], { focus: true });
    });
  }
}

breezerInitScreenTabs();

/**
 * The folded corner under each feature list.
 *
 * `max-height` has to be animated to a measured pixel value, because a
 * transition to `auto` does not run. Opening therefore sets the measured height,
 * then hands back to `none` once the transition is over, so a later reflow — a
 * font arriving, a language with longer lines — cannot end up cut off by a
 * height that was measured before it.
 */
function breezerInitFeatureFolds() {
  for (const list of document.querySelectorAll('[data-feature-list]')) {
    const fold = list.querySelector('[data-feature-fold]');
    const panel = list.querySelector('[data-feature-more]');
    const label = fold && fold.querySelector('[data-feature-fold-label]');
    if (!fold || !panel) continue;

    let settle;

    // One handler for the whole panel. The corner button's own click bubbles in
    // here, which is also how Enter and Space on it end up in the same place.
    list.addEventListener('click', () => {
      // Somebody who just dragged across a sentence wanted the sentence, not a
      // fold that swallows their selection.
      const selection = window.getSelection && window.getSelection();
      if (selection && !selection.isCollapsed) return;

      const open = fold.getAttribute('aria-expanded') === 'true';
      clearTimeout(settle);

      if (open) {
        // From `none` back to a number first, otherwise there is nothing to
        // animate from and the rows vanish in one frame.
        panel.style.maxHeight = `${panel.scrollHeight}px`;
        void panel.offsetHeight;
        panel.setAttribute('data-collapsed', '');
        panel.style.maxHeight = '';
      } else {
        panel.style.maxHeight = `${panel.scrollHeight}px`;
        panel.removeAttribute('data-collapsed');
        settle = setTimeout(() => {
          panel.style.maxHeight = 'none';
        }, 220);
      }

      fold.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (label) {
        label.textContent = open
          ? fold.dataset.labelMore || label.textContent
          : fold.dataset.labelLess || label.textContent;
      }
    });
  }
}

breezerInitFeatureFolds();

//GLightbox({
 // href: "https://www.youtube.com/watch?v=r44RKWyfcFw&fbclid=IwAR21beSJORalzmzokxDRcGfkZA1AtRTE__l5N4r09HcGS5Y6vOluyouM9EM",
 // type: "video",
 // source: "youtube", //vimeo, youtube or local
  //width: 900,
  //autoplayVideos: true,
//});

(function () {
  'use strict';

  /* ========  mobile menu  start ========= */
  // SEO subpages use a slim header without the mobile menu, so guard each lookup.
  const menuWrapper = document.querySelector('.menu-wrapper');
  const body = document.querySelector('body');
  const navbarOpen = document.querySelector('.navbarOpen');
  const navbarClose = document.querySelector('.navbarClose');
  if (navbarOpen && menuWrapper) {
    navbarOpen.addEventListener('click', () => {
      menuWrapper.classList.remove('hidden');
      body.classList.add('overflow-hidden');
    });
  }
  if (navbarClose && menuWrapper) {
    navbarClose.addEventListener('click', () => {
      menuWrapper.classList.add('hidden');
      body.classList.remove('overflow-hidden');
    });
  }

  // === close navbar-collapse when a  clicked
  if (menuWrapper) {
    document.querySelectorAll('.navbar li:not(.submenu-item) a').forEach((e) =>
      e.addEventListener('click', () => {
        menuWrapper.classList.add('hidden');
        body.classList.remove('overflow-hidden');
      })
    );
  }

  // === Sub-menu
  const submenuItems = document.querySelectorAll('.submenu-item');
  submenuItems.forEach((el) => {
    el.querySelector('a').addEventListener('click', () => {
      el.querySelector('a').classList.toggle('active');
      el.querySelector('.submenu').classList.toggle('hidden');
    });
  });

  /* ========  mobile menu end ========= */

  window.onscroll = function () {
    // ===  Sticky Navbar
    const header = document.querySelector('.navbar');
    if (header) {
      if (window.pageYOffset >= 100) {
        header.classList.add('sticky-navbar');
      } else {
        header.classList.remove('sticky-navbar');
      }
    }

    // ===  show or hide the back-top-top button
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
      if (document.body.scrollTop > 50 || document.documentElement.scrollTop > 50) {
        backToTop.style.display = 'flex';
      } else {
        backToTop.style.display = 'none';
      }
    }
  };

  /* ========  themeSwitcher start ========= */

// Theme Vars
const themeSwitcher = document.getElementById('themeSwitcher'); // Button to toggle theme
const systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)'); // Browser/OS preference

// Applies the same rule as the inline pre-paint script in Base.astro: an
// explicit choice wins, otherwise the browser decides. Read localStorage on
// every call, not once at module scope, so a toggle mid-session is respected.
const themeCheck = () => {
  const userTheme = localStorage.getItem('theme');
  if (userTheme === 'dark' || (userTheme !== 'light' && systemThemeQuery.matches)) {
    document.documentElement.classList.add('dark'); // Apply dark mode
  } else {
    document.documentElement.classList.remove('dark'); // Apply light mode
  }
};

// Manual Theme Switch. A choice that lands back on what the browser already
// wants clears the key instead of storing it, so toggling twice returns the
// visitor to following their browser rather than pinning them to a value that
// only looks identical today. Base.astro applies the same rule pre-paint, which
// is what releases anyone still pinned by the old two-state behaviour.
/**
 * The `theme-color` meta tags in Seo.astro are scoped to the OS colour scheme,
 * which is all a static page can know. A visitor who toggles the theme by hand
 * would otherwise keep a status bar from the other scheme, so the tag is kept in
 * step here. Both tags are set: whichever media query matches wins anyway.
 */
const syncStatusBar = () => {
  const dark = document.documentElement.classList.contains('dark');
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute('content', dark ? '#161622' : '#FFFFFF');
  }
};

const themeSwitch = () => {
  const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
  document.documentElement.classList.toggle('dark', next === 'dark');
  syncStatusBar();

  if (next === (systemThemeQuery.matches ? 'dark' : 'light')) {
    localStorage.removeItem('theme');
  } else {
    localStorage.setItem('theme', next);
  }
};

// Add Event Listener to Theme Switcher Button
if (themeSwitcher) {
  themeSwitcher.addEventListener('click', () => {
    themeSwitch();
  });
}

// Follow the browser switching light/dark while the tab is open. themeCheck
// ignores this for visitors who made an explicit choice.
systemThemeQuery.addEventListener('change', themeCheck);

// Invoke Theme Check on Initial Load
themeCheck();
syncStatusBar();
  /* ========  themeSwitcher End ========= */

  /* ========  scroll to top  start ========= */
  function scrollTo(element, to = 0, duration = 500) {
    const start = element.scrollTop;
    const change = to - start;
    const increment = 20;
    let currentTime = 0;

    const animateScroll = () => {
      currentTime += increment;

      const val = Math.easeInOutQuad(currentTime, start, change, duration);

      element.scrollTop = val;

      if (currentTime < duration) {
        setTimeout(animateScroll, increment);
      }
    };

    animateScroll();
  }

  Math.easeInOutQuad = function (t, b, c, d) {
    t /= d / 2;
    if (t < 1) return (c / 2) * t * t + b;
    t--;
    return (-c / 2) * (t * (t - 2) - 1) + b;
  };

  const backToTopBtn = document.querySelector('.back-to-top');
  if (backToTopBtn) {
    backToTopBtn.onclick = () => {
      scrollTo(document.documentElement);
    };
  }
  /* ========  scroll to top  end ========= */
})();

// Document Loaded
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form');
  if (form) {
    // Status is rendered inline rather than through alert(): a native dialog
    // blocks the page, looks like a browser warning, and reads as spam.
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.className = 'mt-4 hidden rounded-md px-4 py-3 text-sm font-medium';
    form.appendChild(status);

    const submitBtn = form.querySelector('button[type="submit"], input[type="submit"], button');

    function showStatus(kind, message) {
      status.textContent = message;
      status.className =
        'mt-4 rounded-md px-4 py-3 text-sm font-medium ' +
        (kind === 'success'
          ? 'bg-primary/10 text-primary'
          : kind === 'error'
            ? 'bg-danger/10 text-danger'
            : 'bg-white/5 text-body');
    }

    function setBusy(busy) {
      if (!submitBtn) return;
      submitBtn.disabled = busy;
      submitBtn.classList.toggle('opacity-60', busy);
      submitBtn.classList.toggle('pointer-events-none', busy);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      // Vite replaces import.meta.env at build time; webpack's DefinePlugin
      // (which handled process.env here) is gone. Only PUBLIC_*-prefixed vars
      // are exposed to client code.
      const webhookUrl = import.meta.env.PUBLIC_WEBHOOK_URL;
      if (!webhookUrl) {
        console.error('PUBLIC_WEBHOOK_URL is not set — contact form cannot submit.');
        showStatus('error', breezerUi('formError'));
        return;
      }

      const formData = new FormData(this);
      const data = {
        name: formData.get('name'),
        company: formData.get('company'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        message: formData.get('message'),
      };

      setBusy(true);
      showStatus('pending', breezerUi('formSending'));

      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
        .then((response) => {
          if (!response.ok) throw new Error('Request failed with status ' + response.status);
          return response.text();
        })
        .then(() => {
          showStatus('success', breezerUi('formSuccess'));
          form.reset();
        })
        .catch((error) => {
          console.error('Contact form submit failed:', error);
          showStatus('error', breezerUi('formError'));
        })
        .finally(() => setBusy(false));
    });
  }

  /**
   * The switcher itself is the list of languages: it renders one anchor per
   * locale with data-lang. Reading that instead of hard-coding a pair means a
   * new language works here without touching this file, which is exactly what
   * went wrong when Swedish was added and the highlight stayed on English.
   */
  var langSwitcher = document.getElementById('lang-switcher');
  var knownLangs = langSwitcher
    ? Array.prototype.map.call(langSwitcher.querySelectorAll('[data-lang]'), function (b) {
        return b.getAttribute('data-lang');
      })
    : [];

  document.querySelectorAll('[data-set-lang]').forEach(function (link) {
    link.addEventListener('click', function () {
      var lang = link.getAttribute('data-set-lang');
      if (knownLangs.indexOf(lang) === -1) return;
      try {
        localStorage.setItem('breezer_lang', lang);
      } catch (e) {
        // Ignore if storage is unavailable.
      }
    });
  });

  if (langSwitcher) {
    var htmlLang = (document.documentElement.lang || '').toLowerCase();
    // <html lang> is regional for some locales (de-AT), so match on the prefix.
    var pathLang = window.location.pathname.split('/')[1];
    var activeLang =
      knownLangs.filter(function (code) {
        return htmlLang.indexOf(code) === 0;
      })[0] ||
      (knownLangs.indexOf(pathLang) !== -1 ? pathLang : null) ||
      knownLangs[0];
    var activeClasses = ['bg-primary', 'text-white', 'pointer-events-none'];
    var inactiveClasses = ['text-body', 'dark:text-white/70'];

    langSwitcher.querySelectorAll('[data-lang]').forEach(function (btn) {
      var isActive = btn.getAttribute('data-lang') === activeLang;
      btn.setAttribute('aria-current', isActive ? 'true' : 'false');
      activeClasses.forEach(function (c) {
        btn.classList.toggle(c, isActive);
      });
      if (isActive) {
        inactiveClasses.forEach(function (c) {
          btn.classList.remove(c);
        });
        btn.classList.remove('hover:text-primary', 'dark:hover:text-primary');
      }
    });
  }
});

/**
 * The homepage's live app mockups — the hero's tracking screen, the stats screen
 * and the quit screen. Split out and imported conditionally because it is a
 * single page's worth of behaviour and every other page would otherwise carry
 * it — the same reason `analytics.js` loads PostHog lazily.
 */
function breezerInitAppScreens() {
  if (!document.querySelector('[data-app-screen]')) return;
  import('./app-screens.js').then(function (m) {
    m.init();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', breezerInitAppScreens);
} else {
  breezerInitAppScreens();
}

/**
 * The community numbers band. Same conditional import as the app screens above: only
 * the homepage has it, and every other page would otherwise carry the ticker for
 * nothing.
 */
function breezerInitCommunityStats() {
  if (!document.querySelector('[data-community-stats]')) return;
  import('./community-stats.js').then(function (m) {
    m.init();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', breezerInitCommunityStats);
} else {
  breezerInitCommunityStats();
}

/**
 * The phone store bar on article pages. Same conditional import: only articles
 * render it.
 */
function breezerInitStoreBar() {
  if (!document.querySelector('[data-store-bar]')) return;
  import('./store-bar.js').then(function (m) {
    m.init();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', breezerInitStoreBar);
} else {
  breezerInitStoreBar();
}

/**
 * The referral counter on the Pro page, which is the app's own widget rebuilt in
 * `Pricing.astro`: three segments, three friends, one month of Pro.
 *
 * Nobody is signed in on a marketing page, so there is no count to read. It runs
 * once, when the card comes into view, and stops at three: what it explains is
 * the mechanic, and an explanation that loops is an advert. The page's only
 * other movement, the sheen over the Pro card, makes the same bargain.
 *
 * Inline rather than a conditional import like the two below: it is twenty lines
 * and a dynamic import would cost a round trip to save them.
 */
function breezerInitReferralDemo() {
  const root = document.querySelector('[data-referral]');
  if (!root) return;

  const segments = Array.from(root.querySelectorAll('[data-referral-seg]'));
  const counter = root.querySelector('[data-referral-count]');
  const reward = root.querySelector('[data-referral-step="3"]');
  if (!segments.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEP_MS = 520;

  function fill(count) {
    segments.forEach((segment, i) => {
      if (i < count) segment.setAttribute('data-filled', '');
      else segment.removeAttribute('data-filled');
    });
    if (counter) counter.textContent = String(count);
    // The last step is the reward, so it only reads as reached once the
    // counter is: the same `count >= THRESHOLD` the app's screen uses.
    if (reward && count >= segments.length) {
      reward.setAttribute('data-done', '');
      const num = reward.querySelector('[data-referral-num]');
      const check = reward.querySelector('[data-referral-check]');
      if (num) num.hidden = true;
      if (check) check.hidden = false;
    }
  }

  function run() {
    // Reduced motion gets the explained state and no counting up, which is the
    // same bargain every other moving thing on this site makes.
    if (reduced) {
      fill(segments.length);
      return;
    }
    segments.forEach((_, i) => {
      window.setTimeout(() => fill(i + 1), STEP_MS * (i + 1));
    });
  }

  if (!('IntersectionObserver' in window)) {
    run();
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      io.disconnect();
      run();
    },
    { threshold: 0.4 },
  );
  io.observe(root);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', breezerInitReferralDemo);
} else {
  breezerInitReferralDemo();
}
