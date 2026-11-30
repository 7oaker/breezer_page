/**
 * Shows the phone store bar on article pages between the inline store box and the
 * end one. Why it exists and where it sits: src/components/StoreBar.astro.
 */
export function init() {
  const bar = document.querySelector('[data-store-bar]');
  if (!bar) return;

  const os = detectOs();
  if (!os) return;
  bar.querySelectorAll('[data-os]').forEach((link) => {
    if (link.getAttribute('data-os') !== os) link.remove();
  });

  // Pages too short for an inline box fall back to the heading, so the bar still
  // waits until the reader has started.
  const start = document.querySelector('[data-inline-cta]') ?? document.querySelector('article h1');
  const end = document.querySelector('[data-end-cta]');
  const phone = window.matchMedia('(max-width: 767px)');

  let pastStart = false;
  let atEnd = false;
  let dismissed = false;

  const update = () => {
    const show =
      phone.matches &&
      pastStart &&
      !atEnd &&
      !dismissed &&
      // Same strip of screen. The banner is removed from the DOM once answered.
      !document.getElementById('breezer-cookie-banner');
    bar.classList.toggle('is-visible', show);
    document.body.classList.toggle('has-store-bar', show);
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === start) {
        pastStart = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      } else if (entry.target === end) {
        // In view, or already scrolled past it into the footer.
        atEnd = entry.isIntersecting || entry.boundingClientRect.top < 0;
      }
    }
    update();
  });
  if (start) observer.observe(start);
  if (end) observer.observe(end);

  new MutationObserver(update).observe(document.body, { childList: true });
  phone.addEventListener('change', update);

  bar.querySelector('[data-store-bar-close]')?.addEventListener('click', () => {
    dismissed = true;
    update();
  });
}

function detectOs() {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return 'android';
  // iPadOS reports itself as a Mac. The touch points give it away.
  if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  return null;
}
