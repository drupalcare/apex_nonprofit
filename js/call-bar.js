/**
 * @file
 * APEX Nonprofit: the help call bar on phones.
 *
 * Below the main region breakpoint (data-apex-breakpoint on <html>, set by
 * apex_layout), once the first phone link in the main content has scrolled
 * up out of view, a bar fixed to the bottom of the screen repeats that link.
 * The number and its words are copied from the content link, so the content
 * stays the one source. Without a phone link in main, without JavaScript or
 * without IntersectionObserver, nothing is added and the page is as before.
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
   * Same query as apex_layout's sidebar scripts: the layout grid starts at
   * min-width: breakpoint, so the query stops 0.02px short of it.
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
            const show = media.matches && scrolledPast;
            bar.hidden = !show;
            document.documentElement.classList.toggle(SHOWN_CLASS, show);
          };

          // Shown only once the link has left the screen at the top, never
          // before the visitor has reached it.
          const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              scrolledPast =
                !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
            });
            update();
          });
          observer.observe(source);
          media.addEventListener('change', update);
        },
      );
    },
  };
})(Drupal, once);
