/**
 * @file
 * APEX Nonprofit: "Listen to this page", the page read aloud by the device.
 *
 * Adds a Listen (pause) button and a Stop button at the top of the main
 * content (main#main-middle). The browser's own speech engine reads the
 * visible text of the main content in short pieces, one per heading or
 * paragraph; nothing is sent to a server. Text comes from innerText, so
 * hidden tab panels and other hidden content are skipped.
 *
 * Progressive enhancement: without JavaScript, without the Web Speech API
 * (speechSynthesis) or without main#main-middle, no button is added and the
 * page is as before. Reading never starts on its own; screen-reader users
 * keep their own reader.
 *
 * @requires core/drupal
 * @requires core/once
 *
 * @param {Object} Drupal
 *   The Drupal global object.
 * @param {Function} once
 *   Core's once() function, which marks elements so a behavior runs once each.
 */

(function (Drupal, once) {
  /**
   * Longest piece handed to the speech engine at once, in characters.
   *
   * Some engines stop a long utterance part way through, so long paragraphs
   * are split at sentence ends, then at commas, then at spaces.
   *
   * @const {number}
   */
  const MAX_CHUNK = 220;

  /**
   * Splits one line of text into pieces no longer than MAX_CHUNK.
   *
   * @param {string} text
   *   One heading or paragraph, whitespace already collapsed.
   *
   * @return {string[]}
   *   The pieces, in reading order.
   */
  function splitLong(text) {
    if (text.length <= MAX_CHUNK) {
      return [text];
    }
    const pieces = [];
    let rest = text;
    while (rest.length > MAX_CHUNK) {
      const head = rest.slice(0, MAX_CHUNK);
      let cut = Math.max(
        head.lastIndexOf('. '),
        head.lastIndexOf('! '),
        head.lastIndexOf('? '),
      );
      if (cut < MAX_CHUNK / 3) {
        cut = Math.max(head.lastIndexOf(', '), head.lastIndexOf('; '));
      }
      if (cut < MAX_CHUNK / 3) {
        cut = head.lastIndexOf(' ');
      }
      if (cut <= 0) {
        cut = MAX_CHUNK - 1;
      }
      pieces.push(rest.slice(0, cut + 1).trim());
      rest = rest.slice(cut + 1).trim();
    }
    if (rest) {
      pieces.push(rest);
    }
    return pieces;
  }

  /**
   * Collects the visible text of the main content as reading pieces.
   *
   * @param {HTMLElement} root
   *   The element whose children hold the main content.
   * @param {HTMLElement} skip
   *   The listen controls, never read aloud.
   *
   * @return {string[]}
   *   The pieces, in reading order.
   */
  function collectChunks(root, skip) {
    const chunks = [];
    Array.from(root.children).forEach((child) => {
      if (child === skip) {
        return;
      }
      // innerText puts a line break between block elements (headings,
      // paragraphs, list items) and leaves out hidden content.
      (child.innerText || '').split(/\n+/).forEach((line) => {
        const text = line.replace(/\s+/g, ' ').trim();
        if (text) {
          chunks.push(...splitLong(text));
        }
      });
    });
    return chunks;
  }

  /**
   * Adds the listen controls to the main content.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Builds the controls once, only when the browser can speak.
   */
  Drupal.behaviors.apexNonprofitListen = {
    attach(context) {
      if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) {
        return;
      }
      once('apex-nonprofit-listen', 'main#main-middle', context).forEach(
        (main) => {
          const synth = window.speechSynthesis;
          const root =
            main.querySelector(':scope > .apex-region-slot__inner') || main;
          const lang = document.documentElement.lang || '';
          const labelIdle = Drupal.t('Listen to this page');
          const labelActive = Drupal.t('Pause reading');

          const bar = document.createElement('div');
          bar.className = 'apex-nonprofit-listen';
          bar.setAttribute('role', 'group');
          bar.setAttribute('aria-label', Drupal.t('Read this page aloud'));

          const toggle = document.createElement('button');
          toggle.type = 'button';
          toggle.className = 'apex-nonprofit-listen__toggle';
          toggle.textContent = labelIdle;

          const stop = document.createElement('button');
          stop.type = 'button';
          stop.className = 'apex-nonprofit-listen__stop';
          stop.textContent = Drupal.t('Stop reading');
          stop.hidden = true;

          bar.append(toggle, stop);
          const skipTarget = root.querySelector(':scope > #main-content');
          if (skipTarget) {
            skipTarget.after(bar);
          } else {
            root.prepend(bar);
          }

          // 'idle', 'playing' or 'paused'.
          let state = 'idle';
          // Bumped on every start and stop, so the end event of a cancelled
          // utterance never moves reading on.
          let run = 0;

          function showState(next) {
            state = next;
            if (state === 'idle') {
              toggle.textContent = labelIdle;
              toggle.removeAttribute('aria-pressed');
              // Keep keyboard focus on a visible control.
              const hadFocus = document.activeElement === stop;
              stop.hidden = true;
              if (hadFocus) {
                toggle.focus();
              }
              return;
            }
            toggle.textContent = labelActive;
            toggle.setAttribute(
              'aria-pressed',
              state === 'paused' ? 'true' : 'false',
            );
            stop.hidden = false;
          }

          function finish() {
            run += 1;
            synth.cancel();
            showState('idle');
          }

          function speak(chunks, index, thisRun) {
            if (thisRun !== run) {
              return;
            }
            if (index >= chunks.length) {
              finish();
              return;
            }
            const utterance = new window.SpeechSynthesisUtterance(
              chunks[index],
            );
            if (lang) {
              utterance.lang = lang;
            }
            utterance.onend = () => speak(chunks, index + 1, thisRun);
            utterance.onerror = (event) => {
              if (thisRun !== run) {
                return;
              }
              if (event.error === 'interrupted' || event.error === 'canceled') {
                return;
              }
              finish();
            };
            synth.speak(utterance);
          }

          function start() {
            const chunks = collectChunks(root, bar);
            if (!chunks.length) {
              return;
            }
            run += 1;
            synth.cancel();
            showState('playing');
            speak(chunks, 0, run);
          }

          toggle.addEventListener('click', () => {
            if (state === 'idle') {
              start();
            } else if (state === 'playing') {
              synth.pause();
              showState('paused');
            } else {
              synth.resume();
              showState('playing');
            }
          });

          stop.addEventListener('click', finish);

          // Leaving the page (or putting it in the back/forward cache) stops
          // the voice.
          window.addEventListener('pagehide', () => {
            if (state !== 'idle') {
              finish();
            }
          });
        },
      );
    },
  };
})(Drupal, once);
