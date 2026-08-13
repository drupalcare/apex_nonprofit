# APEX Nonprofit

Nonprofit / NGO sub-theme for [APEX](https://www.drupal.org/project/apex). Storytelling-scroll homepage with three landing layouts (donation page, impact case-study, fundraiser event). Targets nonprofits, charities, foundations, and advocacy orgs.

## Overview

apex_nonprofit is the catalog's mission-rooted sub-theme. Per the [APEX Sub-Theme Catalog](../../docs/planning/APEX-SUBTHEME-CATALOG.md):

- **Audience**: nonprofits, charities, foundations, advocacy orgs
- **Visual identity**: DM Sans humanist (single family for both display + body), Green 700 `#15803d` mission primary, Orange 600 `#ea580c` donation accent
- **Homepage archetype**: Storytelling scroll
- **Landing layouts**: donation page, impact case-study, fundraiser event
- **Content emphasis**: case_study (impact stories), announcement (campaigns), event (fundraisers), person (staff, board), service (programs)

## Audience

Sites where mission-driven storytelling and donor trust matter most. Drupal already powers American Cancer Society, Doctors Without Borders, Greenpeace, charity: water, and major NGOs. Per M+R Benchmarks 2024, monthly giving outpaces one-time 5+ years running; per NTEN State of the Nonprofit Sector, ESG transparency expectations are rising. apex_nonprofit makes recurring giving + financial transparency first-class concerns rather than afterthoughts.

## Visual identity

| Aspect | Choice |
|---|---|
| Typography | DM Sans (Manrope / Nunito Sans / system fallback) — single humanist family, weight contrast for hierarchy |
| Type scale | H1 clamp(2rem, 3vw + 1rem, 3.25rem); body 1.0625rem / 1.65 line-height (slightly larger for emotional weight + older-donor accessibility) |
| Palette | Green 700 `#15803d` mission primary + Slate 600 `#475569` supportive + Orange 600 `#ea580c` donate accent (overridable via `apex_schemes` for cause-specific palettes) |
| Density | Generous; image-led; mission-forward |
| Reading measure | 65ch (story-page emotional pacing) |
| Layout direction | LTR + RTL via logical properties |
| Accessibility | WCAG 2.2 AA baseline. 3px focus ring, 44px+ default touch targets, 48px+ donate-CTA targets (donate is THE conversion). |

## Layouts

### Homepage — Storytelling scroll

Region map per the catalog:

```
[apex_top_bar — donate now / events / contact]
[apex_header — logo + tagline]
[apex_main_navigation — mission / impact / get involved / about]
[apex_hero — story-driven full-bleed (image + headline + apex-nonprofit-donate-cta)]
[apex_content_pre — apex-nonprofit-impact-meter (real-time fundraising)]
[apex_content — apex-nonprofit-story-card grid + upcoming events + ways to give]
[apex_content_post — apex-nonprofit-recurring-giving + planned giving + corporate partners]
[apex_footer — mission + apex-nonprofit-trust-strip + accreditation + tax ID]
```

### Landing layouts

| Archetype | Drupal template | Content type |
|---|---|---|
| Donation page | `node--apex-page--donation.html.twig` (template suggestion) | apex_page |
| Impact case-study | `node--apex-case-study--full.html.twig` | apex_case_study |
| Fundraiser event | `node--apex-event--full.html.twig` | apex_event |

## SDC components

Per the catalog spec — 5 components ship with apex_nonprofit:

- `apex-nonprofit-donate-cta` — large donation entry-point with suggested-amount radio buttons + impact-per-dollar context + custom-amount input + recurring-monthly toggle + warm-orange Donate CTA
- `apex-nonprofit-impact-meter` — real-time fundraising progress bar + 2-4 impact-data metrics + campaign-deadline indicator
- `apex-nonprofit-story-card` — three sizes (feature / grid / compact); image-led beneficiary stories with program tag + outcome metric + location
- `apex-nonprofit-recurring-giving` — sustaining-member signup card with featured monthly amount + impact-per-month + warm-orange Become-a-sustainer CTA + social-proof member count
- `apex-nonprofit-trust-strip` — accreditation badges (Charity Navigator, Candid, BBB Wise Giving Alliance, etc.) + 501(c)(3) legal status + tax-ID + financials link; ESG transparency baseline

Components live in `components/<name>/` per the [sub-theme contract](../../docs/architecture/sub-theme-contract.md#sdc-components-contract).

## Demo content

apex_nonprofit's demo content pack (`content/`) imports ~45 nodes via `drush apex:import-demo apex_nonprofit`:

| Content type | Count |
|---|---|
| apex_case_study (impact stories) | 8 |
| apex_announcement (campaigns) | 10 |
| apex_event (fundraisers) | 6 |
| apex_person (staff / board) | 8 |
| apex_service (programs) | 5 |
| apex_article (mission content) | 8 |

## Installation

```bash
composer require drupal/apex_nonprofit
drush theme:enable apex_nonprofit
drush config:set system.theme default apex_nonprofit
drush cr
```

The sub-theme **automatically enables every APEX module** the parent theme depends on.

To install the demo content pack:

```bash
drush apex:import-demo apex_nonprofit   # Drush command shipped by W5 Phase A scaffolding
```

## Customization

Per the [APEX cascade-layer contract](../../docs/architecture/css-cascade-layers.md):

- **Plain CSS** in this sub-theme beats every `@layer apex.*` rule. Brand assertions (DM Sans, emerald/orange palette, donation-CTA discipline) go here.
- **Layered CSS** (`@layer apex.base`, `@layer apex.components`, etc.) opts into a default that admin Live Editor / modules can override.

Cause-specific orgs typically swap mission emerald for their issue-rooted palette via apex_schemes — climate orgs go ocean-blue, advocacy goes magenta, education goes warm-amber-on-navy. The engine derives the full per-region palette from those primary/secondary/accent anchors.

## Beneficiary photography ethics

Story-card and impact-page templates expect ethically-sourced, consent-cleared photography of program beneficiaries. The `apex-nonprofit-story-card` SDC requires `image_alt` (not just `image_src`) so accessibility + ethical storytelling are first-class concerns. Per APEX's FTC compliance discipline applied across the catalog, AI-generated beneficiary imagery is forbidden — only real consenting subjects.

## Dependencies

- Drupal core `^11.1`
- `apex_theme` (parent theme — auto-pulls every APEX module the parent depends on)

## Screenshots

_Pending Phase 5 docs polish per [W2 v1-readiness](../../docs/planning/workstreams/2-apex-v1-readiness.md)._

## Changelog

See [CHANGELOG.md](./CHANGELOG.md).

## Troubleshooting

_Pending Phase 5 docs polish. For now, see [APEX-KNOWLEDGE-BASE.md](../../docs/APEX-KNOWLEDGE-BASE.md) and the [APEX briefing](../../docs/APEX-BRIEFING.md)._

## License

GPL-2.0-or-later. Part of the [APEX](https://www.drupal.org/project/apex) design system. Sub-themes are FREE per the [APEX commercial structure](../../docs/planning/workstreams/INDEX.md#commercial-structure-locked-expanded-2026-04-26).
