/**
 * Behaviour for the quit screen (`src/components/home/LiveQuit.astro`): the
 * clock on the picture of the app runs, second by second, as the app's does.
 * Nothing is operable. It starts where the picture stands, whenever the page
 * was built, so the figures around it stay true.
 */

/**
 * The milestone push. It arrives once, because a milestone does: the press
 * screen loops its friend's notification on purpose, since that loop is the
 * social claim it is making, and repeating a "day 24 reached" would read as a
 * bug rather than as a second friend.
 *
 * The delay is short because the arming below waits for the banner itself to be
 * on screen: it only has to be long enough for the push to read as arriving
 * rather than as part of the mockup, not long enough to cover a scroll.
 */
const NOTIFICATION_AFTER_MS = 700;
const NOTIFICATION_VISIBLE_MS = 6000;

export function init() {
  const root = document.querySelector('[data-quit-phone]');
  if (!root) return;

  let clock;
  try {
    clock = JSON.parse(root.dataset.clock || '');
  } catch {
    return;
  }

  // A number changing once a second is exactly what this preference asks to be
  // spared, and the site's convention is a completely still page. The markup is
  // already rendered at its seeded values, so opting out simply leaves the clock
  // there. The push still arrives: it lands once and then holds still, which is
  // the same bargain the press screen's banner makes under this preference.
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const from = Date.now() - ((clock.hours * 60 + clock.minutes) * 60 + clock.seconds) * 1000;
  const chips = {};
  root.querySelectorAll('[data-quit-chip]').forEach((node) => {
    chips[node.dataset.quitChip] = node;
  });

  function update() {
    const passed = Math.floor((Date.now() - from) / 1000);
    const now = { hours: Math.floor(passed / 3600) % 24, minutes: Math.floor(passed / 60) % 60, seconds: passed % 60 };
    Object.keys(chips).forEach((key) => {
      const next = String(now[key]);
      if (chips[key].textContent !== next) chips[key].textContent = next;
    });
  }

  // The push. Armed off the banner's own visibility rather than the phone's, so
  // a visitor who scrolls straight past does not spend their one notification on
  // an empty viewport, and the delay above can be short enough to still be there
  // when they arrive. The banner sits at the top of a 594px device: the phone
  // being a fifth on screen says nothing about whether the strip the push lands
  // on is.
  const banner = root.querySelector('[data-quit-banner]');
  let bannerTimer = null;
  let bannerFired = false;
  // Starts closed where an observer will answer within a frame, and open where
  // there is none to answer at all, since without one the push would otherwise
  // never arrive.
  let bannerOnScreen = !('IntersectionObserver' in window);

  function startBanner() {
    if (!banner || bannerFired || bannerTimer) return;
    bannerTimer = window.setTimeout(() => {
      bannerFired = true;
      banner.setAttribute('data-visible', '');
      // No handle kept: it fires once, so there is never a second one to cancel.
      window.setTimeout(() => banner.removeAttribute('data-visible'), NOTIFICATION_VISIBLE_MS);
    }, NOTIFICATION_AFTER_MS);
  }

  function stopBanner() {
    if (!bannerTimer) return;
    window.clearTimeout(bannerTimer);
    bannerTimer = null;
  }

  // Nothing ticks while the phone is off-screen or the tab is in the background.
  let timer = null;
  let onScreen = true;

  function sync() {
    if (bannerOnScreen && !document.hidden) startBanner();
    else stopBanner();

    if (onScreen && !document.hidden) {
      if (!timer && !reduced) {
        update();
        timer = window.setInterval(update, 1000);
      }
    } else if (timer) {
      window.clearInterval(timer);
      timer = null;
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
