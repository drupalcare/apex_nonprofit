/**
 * @file
 * APEX Nonprofit: the help call bar on phones.
 *
 * Below the main region breakpoint, once the first phone link in the main
 * content has scrolled out of view, a fixed bar repeats that link. Without
 * a phone link, JavaScript or IntersectionObserver, nothing is added.
 *
 * @param {Object} Drupal
 *   The Drupal global object.
 * @param {Function} once
 *   Core's once() function, which marks elements so a behavior runs once each.
 */

(function (Drupal, once) {
  /**
   * The class on <html> while the bar shows; the CSS pads the page with it.
   *
   * @type {string}
   */
  const SHOWN_CLASS = 'apex-nonprofit-has-call-bar';

  /**
   * Builds the "below the main breakpoint" media query.
   *
   * The layout grid starts at min-width: breakpoint, so this stops 0.02px short.
   *
   * @return {string|null}
   *   The media query, or null when the attribute is missing.
   */
  const belowBreakpointQuery = () => {
    const value = parseInt(document.documentElement.dataset.apexBreakpoint, 10);
    return value > 0 ? `(max-width: ${value - 0.02}px)` : null;
  };

  /**
   * Builds the bar: a complementary landmark holding one real link.
   *
   * @param {HTMLAnchorElement} source
   *   The first phone link in the main content.
   *
   * @return {HTMLElement}
   *   The bar, hidden.
   */
  const buildBar = (source) => {
    const bar = document.createElement('aside');
    bar.className = 'apex-nonprofit-call-bar';
    bar.setAttribute('aria-label', Drupal.t('Call for help'));
    bar.hidden = true;

    const link = document.createElement('a');
    link.className = 'apex-nonprofit-call-bar__link';
    link.href = source.getAttribute('href');
    link.textContent = source.textContent.trim();
    bar.appendChild(link);

    return bar;
  };

  /**
   * Adds the help call bar for the first phone link in the main content.
   *
   * @type {Drupal~behavior}
   */
  Drupal.behaviors.apexNonprofitCallBar = {
    attach(context) {
      once('apex-nonprofit-call-bar', 'main#main-middle', context).forEach(
        (main) => {
          const source = main.querySelector('a[href^="tel:"]');
          const query = belowBreakpointQuery();
          if (
            !source ||
            !source.textContent.trim() ||
            !query ||
            !('IntersectionObserver' in window)
          ) {
            return;
          }

          const media = window.matchMedia(query);
          const bar = buildBar(source);
          // Inside .apex-page, so the bar reads the scheme's --r-* colors.
          (main.closest('.apex-page') || document.body).appendChild(bar);

          let scrolledPast = false;
          const update = () => {
            // A focused link stays, so keyboard focus is never lost.
            const show =
              media.matches &&
              (scrolledPast || bar.contains(document.activeElement));
            bar.hidden = !show;
            document.documentElement.classList.toggle(SHOWN_CLASS, show);
          };

          // Shown only once the link has left the screen at the top, never
          // before the visitor has reached it. A link in a closed panel has
          // no height and does not count.
          const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              const box = entry.boundingClientRect;
              scrolledPast =
                !entry.isIntersecting && box.height > 0 && box.bottom <= 0;
            });
            update();
          });
          observer.observe(source);
          media.addEventListener('change', update);
          bar.addEventListener('focusout', () => {
            window.requestAnimationFrame(update);
          });
        },
      );
    },
  };
})(Drupal, once);
