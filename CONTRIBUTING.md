# Contributing to APEX Nonprofit

Patches are welcome in the drupal.org issue queue:
https://www.drupal.org/project/issues/apex_nonprofit. Drupal's coding
standards apply. Report a security problem as `SECURITY.md` describes, never
in the public queue.

## Where a change belongs

- This theme: the nonprofit look, the color scheme, the page styles, the
  templates in `templates/` and the two recipes.
- [apex_theme](https://www.drupal.org/project/apex_theme): page structure,
  regions and shared templates. If an issue shows with APEX Theme alone,
  report it there.
- The [apex](https://www.drupal.org/project/apex) modules: settings and
  behavior.

## CSS rules

- Use the APEX tokens and scheme properties: no hardcoded colors, lengths,
  durations or opacities.
- Write defaults in a layer that loses to the site owner's settings.
- Use logical properties only, so right-to-left languages work.
- Every file carries four media queries: `prefers-reduced-motion`,
  `prefers-contrast: more`, `forced-colors: active` and `print`.

## Local checks

```sh
phpcs --standard=phpcs.xml .
phpstan analyse -c phpstan.neon
twig-cs-fixer lint templates/
```

Check the file count as well as the exit code: phpcs exits 0 when it read no
files.

## Before you open the merge request

- [ ] phpcs and phpstan pass, with a file count above zero
- [ ] the change belongs in this theme, not in `apex_theme` or an APEX module
- [ ] no new hardcoded color, length, duration or opacity
