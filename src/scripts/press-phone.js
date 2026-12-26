/**
 * Behaviour for the hero's live app mockup (`src/components/home/LivePress.astro`).
 *
 * Loaded only when `[data-press-phone]` is on the page, which is the homepage
 * and nowhere else. The markup already shows every value at its first state, so
 * nothing here paints anything on load, it only reacts.
 *
 * The arithmetic mirrors `react_Breezer/components/homecards/TrackingView.jsx`:
 * a press is one pouch, so overall +1, cost + the unit price, usage time +30min,
 * and today +1 on the button's band and in today's column.
 */
import { track } from './analytics.js';

/** 908 € for 3632 pouches: what the app counts a pouch at when nothing else is known. */
const UNIT_PRICE = 0.25;
/** The app values a pouch at half an hour of use. */
const MINUTES_PER_POUCH = 30;

/** Names for the friend whose push arrives. Rotated so a repeat is not a replay. */
const FRIENDS = ['Marcus', 'Jonas', 'Elin'];

const FIRST_NOTIFICATION_MS = 2000;
const NOTIFICATION_EVERY_MS = 14000;
const NOTIFICATION_VISIBLE_MS = 5000;

/**
 * A press resets the clock to this instead of leaving the next push wherever the
 * 14s cycle happens to be. The friend's pouch is the one thing on this screen
 * that answers the visitor rather than the visitor answering it, and it only
 * reads as an answer while they are still looking at the phone they just
 * touched. The cycle picks up again from there.
 */
const PRESS_NOTIFICATION_MS = 1200;

/**
 * The app greys the button out and disables it for 15 minutes after a pouch, so
 * you cannot log the same one twice. Reproducing that literally would give a
 * visitor exactly one press and then a dead grey circle for the rest of the
 * visit, so the demo keeps the behaviour and shortens the clock: the state is
 * the app's, the duration is not.
 */
const PRESS_LOCK_MS = 9000;

/** The app's `spanText`: the two largest units, "75d 16h". */
function formatUsageTime(total) {
  const d = Math.floor(total / 1440);
  const h = Math.floor((total % 1440) / 60);
  return d ? (h ? `${d}d ${h}h` : `${d}d`) : `${h}h`;
}

export function init() {
  const root = document.querySelector('[data-press-phone]');
  if (!root) return;

  let seed;
  try {
    seed = JSON.parse(root.dataset.seed || '{}');
  } catch {
    return;
  }

  const button = root.querySelector('[data-press-button]');
  const halo = root.querySelector('[data-press-halo]');
  const arrow = root.querySelector('[data-press-arrow]');
  const since = root.querySelector('[data-press-since]');
  const band = root.querySelector('[data-press-band]');
  const todayEl = root.querySelector('[data-press-today]');
  const pieces = [...root.querySelectorAll('[data-press-piece]')];
  const figure = root.querySelector('[data-press-figure]');
  const overallEl = root.querySelector('[data-press-overall]');
  const costEl = root.querySelector('[data-press-cost]');
  const usageTimeEl = root.querySelector('[data-press-usage-time]');
  const banner = root.querySelector('[data-press-banner]');
  const bannerName = root.querySelector('[data-press-banner-name]');

  if (!button) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    today: seed.today ?? 0,
    limit: seed.limit ?? 10,
    overall: seed.overall ?? 0,
    cost: seed.cost ?? 0,
    minutes: seed.minutes ?? 0,
    since: seed.since ?? 0,
  };

  let pressed = false;
  let friendIndex = 0;
  let lockTimer = null;

  // Two text nodes and two units, as the app's SinceCounter sets them.
  function renderSince() {
    if (!since) return;
    const s = String(state.since % 60).padStart(2, '0');
    since.innerHTML = `${Math.floor(state.since / 60)}<i> min</i> ${s}<i> s</i>`;
  }

  function renderStats() {
    const over = state.today > state.limit;
    if (band) band.setAttribute('stroke-dashoffset', String(Number(band.dataset.pressBand) * (1 - Math.min(1, state.today / state.limit))));
    button.toggleAttribute('data-over', over);
    if (todayEl) todayEl.textContent = String(state.today);
    pieces.forEach((piece, i) => piece.toggleAttribute('data-on', i < state.today));
    if (figure) {
      figure.textContent = String(state.today);
      figure.setAttribute('y', over ? '592.5' : '603.5');
    }
    if (overallEl) overallEl.textContent = String(state.overall);
    if (costEl) costEl.textContent = `${Number.isInteger(state.cost) ? state.cost : state.cost.toFixed(2)}€`;
    if (usageTimeEl) usageTimeEl.textContent = formatUsageTime(state.minutes);
  }

  /**
   * The app's cooldown: grey artwork, button disabled. `disabled` is what makes
   * this real rather than decorative — it takes the button out of the tab order
   * and stops a second click, so the guard against double-firing is the same
   * mechanism the app uses rather than a timestamp check bolted on beside it.
   */
  function lock() {
    button.setAttribute('data-locked', '');
    button.disabled = true;
    window.clearTimeout(lockTimer);
    lockTimer = window.setTimeout(() => {
      button.removeAttribute('data-locked');
      button.disabled = false;
    }, PRESS_LOCK_MS);
  }

  function onPress() {
    if (button.disabled) return;

    state.today += 1;
    state.overall += 1;
    state.cost += UNIT_PRICE;
    state.minutes += MINUTES_PER_POUCH;
    state.since = 0;

    renderStats();
    renderSince();

    lock();

    // The halo and the arrow are both invitations. Once one has been accepted
    // they are just noise.
    if (halo) halo.setAttribute('data-pressed', '');
    if (arrow) arrow.setAttribute('data-pressed', '');

    // Pulled forward from wherever the ambient cycle stood, so the press gets an
    // answer rather than silence. Declared below; hoisting is what lets the two
    // read in the order they happen.
    scheduleBanner(PRESS_NOTIFICATION_MS);

    if (!pressed) {
      pressed = true;
      track('hero_press_demo');
    }
  }

  button.addEventListener('click', onPress);

  // The stats card is already a working anchor in the markup, so this only
  // upgrades its jump to a scroll. Modified and non-primary clicks fall through
  // untouched, or open-in-new-tab and middle-click would stop working; reduced
  // motion falls through to the instant jump the anchor would have done anyway.
  const statsLink = root.querySelector('[data-press-stats-link]');
  if (statsLink) {
    statsLink.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const href = statsLink.getAttribute('href');
      const target = href && document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      // Assigning location.hash would jump to the target instantly and then
      // leave the smooth scroll animating from the wrong place. pushState moves
      // the URL without moving the page, so Back still works.
      window.history.pushState(null, '', href);
      track('hero_stats_jump');
    });
  }

  // The clock runs, seconds and all, as the app's does in the first hour.
  let tickTimer = null;
  function startTicking() {
    if (tickTimer) return;
    tickTimer = window.setInterval(() => {
      state.since += 1;
      renderSince();
    }, 1000);
  }
  function stopTicking() {
    if (!tickTimer) return;
    window.clearInterval(tickTimer);
    tickTimer = null;
  }

  // The friend's push. It runs on a cycle of its own, so the social hook lands
  // for a visitor who never touches the button, and a press pulls the next one
  // forward so it also lands for the visitor who does.
  let bannerTimer = null;
  let hideTimer = null;
  /** Reduced motion gets one push and no cycle, so nothing re-arms it. */
  let bannerDone = false;

  function showBanner() {
    if (!banner) return;
    if (bannerName) bannerName.textContent = FRIENDS[friendIndex % FRIENDS.length];
    friendIndex += 1;
    banner.setAttribute('data-visible', '');

    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(
      () => banner.removeAttribute('data-visible'),
      reduced ? 8000 : NOTIFICATION_VISIBLE_MS,
    );
  }

  function scheduleBanner(delay) {
    if (!banner) return;
    stopBanner();
    bannerTimer = window.setTimeout(() => {
      showBanner();
      // Reduced motion gets the notification once and then a still page, the
      // same bargain the rest of the site's ambient animation makes.
      if (reduced) {
        bannerTimer = null;
        bannerDone = true;
        return;
      }
      bannerTimer = window.setInterval(showBanner, NOTIFICATION_EVERY_MS);
    }, delay);
  }
  function stopBanner() {
    if (!bannerTimer) return;
    // Either handle can be live here: the first push is a timeout and the cycle
    // after it an interval. The two share one id space, so clearing both is how
    // one variable holds either.
    window.clearTimeout(bannerTimer);
    window.clearInterval(bannerTimer);
    bannerTimer = null;
  }

  // Nothing runs while the phone is off-screen or the tab is in the background.
  let onScreen = true;
  // The banner has its own answer to "is this visible", because it sits at the
  // top of a 594px device: a fifth of the phone being on screen says nothing
  // about whether the strip the push lands on is. Waiting for the banner itself
  // is what lets the delay above be short instead of long enough to cover a
  // scroll.
  //
  // Starts closed where an observer will answer within a frame, and open where
  // there is none to answer at all, since without one the push would otherwise
  // never arrive.
  let bannerOnScreen = !('IntersectionObserver' in window);

  function sync() {
    if (onScreen && !document.hidden) startTicking();
    else stopTicking();

    if (bannerOnScreen && !document.hidden) {
      if (!bannerTimer && !bannerDone) scheduleBanner(FIRST_NOTIFICATION_MS);
    } else {
      stopBanner();
    }
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        sync();
      },
      { threshold: 0.2 },
    );
    io.observe(root);

    if (banner) {
      // A ratio would be meaningless here: the hidden banner sits on
      // `translateY(-120%)`, which puts most of its box above the screen
      // window's `overflow: hidden`, so it is clipped to roughly a quarter of
      // itself and never reads as more. So: any of it intersecting, against a
      // viewport shortened by 90px at the bottom, which is the distance from the
      // top of the screen window to the bottom edge of the banner where it lands.
      // Intersecting then means the resting banner is fully in view.
      const bannerIo = new IntersectionObserver(
        (entries) => {
          bannerOnScreen = entries.some((entry) => entry.isIntersecting);
          sync();
        },
        { rootMargin: '0px 0px -90px 0px', threshold: 0 },
      );
      bannerIo.observe(banner);
    }
  }

  document.addEventListener('visibilitychange', sync);
  sync();
}
