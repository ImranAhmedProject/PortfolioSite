# Changelog — "Developer Resources" link

This update adds one thing to the portfolio: a **Developer Resources** link to `https://developer.imrantech.cyou` (the separate developer platform) in four places. Routes, the Bangla/English system, the five themes, the search palette, the admin area, the Firebase code and all content are untouched. Three small responsive adjustments were needed so the new link fits and stays reachable; they are listed separately below so you can review or revert them.

## What was added, where

| Place | What visitors see | Files |
|---|---|---|
| Desktop navigation | An outlined pill with a `</>` icon after "Contact". Icon only from 1184 px (name stays as tooltip and for screen readers); the written label "Developer Resources" appears from 1360 px. Opens in a new tab. | `SiteHeader.tsx`, `SiteHeader.module.css` |
| Mobile menu | A last row in the menu sheet: `</>` icon, "Developer Resources", small "external" arrow. The sheet closes when it is tapped. This sheet is also what tablets and small laptops (below 1184 px) use. | `SiteHeader.tsx`, `SiteHeader.module.css` |
| Home page | A slim secondary call-to-action panel between the blog section and the contact form: eyebrow, title, one sentence, outlined button (so "Projects" and "Contact" remain the primary actions). | `DeveloperResourcesCta.tsx` (new), `page.tsx`, `site.css` |
| Footer | First item of the **Resources** column (above Download CV, Privacy, Sitemap). | `SiteFooter.tsx` |

All links use `href="https://developer.imrantech.cyou"`, `target="_blank"`, `rel="noopener noreferrer"` and a screen-reader note "(opens in a new tab)" taken from the site's existing `a11y.external` string. The address is written once, in `src/config/site.ts`.

## Responsive adjustments the new link required (these change existing layout)

1. **Desktop menu now starts at 1184 px (was 992 px).** In English the original menu was already exactly as wide as the header bar at about 990 px (no spare room at all), so a new item could not fit. Between 992 and 1183 px the menu button and sheet — which contain every link, including the new one — are shown instead of the desktop menu. Bangla had room, but one breakpoint for both languages keeps the behaviour predictable. The "Ctrl K" search hint still appears from 992 px as before. *Revert:* change `74rem` back to `62rem` in `SiteHeader.module.css` (and drop the pill on the desktop bar).
2. **Narrow phones (below 376 px): the written name is hidden, the logo stays.** The five header buttons need about 215 px; at 360 px the menu button was clipped by 9 px and at 320 px it was completely off-screen, which would have hidden the mobile menu — and the new link in it. The brand link keeps its accessible name. This is a fix for an existing problem, not caused by the new link. *Revert:* delete the `@media (max-width: 23.5rem)` block in `SiteHeader.module.css`.
3. **Footer columns (from 992 px): ratios `1.7/0.8/0.9/1.4` → `1.4/0.75/1.2/1.4`.** The Resources column was too narrow, so "Developer Resources" wrapped onto two lines. *Revert:* restore the old ratios in `src/styles/site.css` (the `@media (min-width: 62rem)` footer rule).

## Every modified or new file

| File | Change |
|---|---|
| `src/config/site.ts` | New constant `DEVELOPER_RESOURCES_URL`. |
| `src/i18n/messages/en.ts` | `nav.developerResources: 'Developer Resources'` and a `devCta` block (eyebrow, title, text, button). |
| `src/i18n/messages/bn.ts` | The same keys in Bangla (`ডেভেলপার রিসোর্স`, …). Key parity with English is enforced by the existing `tests/i18n.test.ts`. |
| `src/components/shared/Icon.tsx` | New `code` icon (`</>`), same stroke style as the others. |
| `src/components/layout/SiteHeader.tsx` | New `DeveloperLink` (desktop list) and one extra row in the mobile sheet. Existing items, active-pill animation, search button, motion toggle, language switch and theme selector are unchanged. |
| `src/components/layout/SiteHeader.module.css` | Styles `.devLink`, `.devLabel`, `.sheetDev`, `.sheetExt`; the 74rem / 85rem media queries; the narrow-phone rule (adjustments 1 and 2). |
| `src/components/layout/SiteFooter.tsx` | One extra `<li>` in the Resources list. |
| `src/components/sections/DeveloperResourcesCta.tsx` | **New** server component for the home-page call-to-action. |
| `src/app/(site)/[locale]/page.tsx` | Imports and renders `<DeveloperResourcesCta />` before `<ContactSection />`. |
| `src/styles/site.css` | Footer column ratios (adjustment 3) and the `.devcta*` rules appended at the end of the file. |
| `tests/developer-resources.test.tsx` | **New** — 9 tests: address, translations, footer link, home call-to-action, header wiring. |
| `CHANGELOG-DEVELOPER-RESOURCES.md` | This file. |

## What was verified (in a cloud sandbox)

* `npm run check` (type-check, ESLint, tests): all pass — 325 tests, 9 of them new.
* Production build `next build --webpack` succeeds (56 static pages). The sandbox could reach neither Google Fonts nor Firestore, so fonts were replaced by a stub and content fell back to the built-in defaults.
* A real-browser check (headless Chromium) against that production build, in English and Bangla, at 17 widths from 320 to 1920 px:
  * no horizontal page overflow; the desktop header never overflows or overlaps and keeps at least 20 px of spare room; below 1184 px the menu button is always inside the screen;
  * the mobile sheet opens, has seven rows, the new link opens the other site in a new tab and closes the sheet;
  * the home call-to-action is directly before the contact section, scroll-reveals normally and fits at every width; the footer link sits in the Resources column;
  * no console errors or failed requests; `/en` and `/bn` projects, blog, about, services and privacy pages, `sitemap.xml` and `robots.txt` still answer 200; language switch and the search palette (Ctrl+K and button) still work; the pill takes each of the five themes' accent colour.
* Screenshots of the desktop header, mobile menu, call-to-action and footer were inspected in one theme.

## Not verified

* `https://developer.imrantech.cyou` does not exist until the separate `DeveloperResources` project is deployed and the subdomain is connected in Vercel; until then the new links lead nowhere.
* The real web fonts were not loaded in the sandbox, so pixel measurements used fallback font metrics; with the real fonts text widths may differ by a few pixels (every tested desktop width keeps at least 20 px spare, the tightest sampled ones about 44 px).
* The Turbopack production build with real Google Fonts and live Firestore content (`npm run build` as in `README.md`) should be run once on Vercel or in Codespaces.
* Colour contrast of the pill and call-to-action was checked by eye in one theme only; in the other four themes the colours were read from the page but not inspected visually.

## How to undo everything

Delete `src/components/sections/DeveloperResourcesCta.tsx` and `tests/developer-resources.test.tsx`; remove the `DeveloperLink` and `sheetDev` markup from `SiteHeader.tsx`, the `<li>` from `SiteFooter.tsx`, the `<DeveloperResourcesCta />` line from `page.tsx`, the `devCta` / `developerResources` keys from both message files, the `code` icon from `Icon.tsx`, the constant from `config/site.ts`, and the added CSS (and the three adjustments above). No data, routes or settings were touched.
