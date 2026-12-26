/**
 * Behaviour for the statistics screen (`src/components/home/LiveStats.astro`):
 * four pictures of the app, one per period, and the app's own switch between
 * them. The markup already shows the week, so nothing here paints on load.
 */

/** The order the demo cycles through when nobody has touched it. */
const PERIODS = ['day', 'week', 'month', 'year'];

/** How long a period stays before the demo moves on by itself: long enough to read it. */
const AUTO_CYCLE_MS = 3600;

export function init() {
  const root = document.querySelector('[data-stats-phone]');
  if (!root) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Moves the screen to a period and marks the matching button. */
  function select(period) {
    root.querySelectorAll('[data-stats-period]').forEach((other) => {
      other.setAttribute('aria-pressed', String(other.dataset.statsPeriod === period));
    });
    root.querySelectorAll('[data-stats-shot]').forEach((shot) => {
      const on = shot.dataset.statsShot === period;
      shot.toggleAttribute('data-on', on);
      if (on) shot.removeAttribute('aria-hidden');
      else shot.setAttribute('aria-hidden', 'true');
    });
  }

  let current = 'week'; // what the markup already renders
  let cycleTimer = null;
  // Once someone has picked a period, the demo stops picking for them.
  let taken = false;

  function stopCycle() {
    if (!cycleTimer) return;
    window.clearInterval(cycleTimer);
    cycleTimer = null;
  }

  function startCycle() {
    if (cycleTimer || taken || reduced) return;
    cycleTimer = window.setInterval(() => {
      current = PERIODS[(PERIODS.indexOf(current) + 1) % PERIODS.length];
      select(current);
    }, AUTO_CYCLE_MS);
  }

  root.querySelectorAll('[data-stats-period]').forEach((button) => {
    button.addEventListener('click', () => {
      taken = true;
      stopCycle();
      current = button.dataset.statsPeriod;
      select(current);
    });
  });

  // Nothing cycles while the chart is off-screen or the tab is in the
  // background — the same bargain the other two screens make.
  let onScreen = true;

  function sync() {
    if (onScreen && !document.hidden) startCycle();
    else stopCycle();
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        sync();
      },
      { threshold: 0.3 },
    );
    io.observe(root);
  }

  document.addEventListener('visibilitychange', sync);
  sync();
}
