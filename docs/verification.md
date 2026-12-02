# Verification record

Date: **2026-12-02** (America/New_York). Local QA passed using Node.js **24.22.3**, npm **10.9.2**, Playwright **1.65.1**, Chromium revision **1255**, and fake-indexeddb **6.2.8** for isolated unit tests.

| Required command | Actual outcome |
| --- | --- |
| `npm ci` | Passed; 207 packages installed, 208 audited |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm test` | **30 passed** in 3 files |
| `npm run build` | Passed; 18 transformed modules, 3-resource offline manifest |
| `npm run test:e2e` | **10 passed**, production preview |
| `npm audit` | **0 known vulnerabilities** |

## Measured coverage

V8: statements **90.84% (258/284)**; branches **84.40% (157/186)**; functions **86.07% (68/79)**; lines **96.50% (138/143)** across App, notes and offline modules. Entrypoint, setup, declarations and tests are excluded. Generated service-worker runtime behavior is verified in actual browser tests; those checks are not folded into the unit coverage percentage.

## Actual offline and isolation evidence

The production test waited for Offline ready and a controlling worker, created/saved a synthetic note, called Playwright `context.setOffline(true)`, reloaded, reopened and edited the note, saved while offline, reloaded again and verified the exact saved text. It then returned online and created another note successfully. `docs/screenshots/offline-proof.png` is an actual capture after offline editing and reload.

Another browser test created an unrelated `project100-999-keep` cache plus an obsolete `project100-028-shell-obsolete` cache. After this project's worker reinstall, its obsolete cache was gone and the unrelated cache remained. All cached resource URLs were inside this project's scope. A page under `/unrelated-project/` had no controlling service worker. These checks ran against a local origin shared by the tested paths, matching the relevant GitHub Pages isolation model.

## Other verified behavior

Transaction tests verify UUIDs, canonical timestamps, clock regression, immutable edits, bounded fields, stable sorting, CRUD/reopen persistence, duplicate IDs, malformed record preservation, quota aborts, creation-time invariants and stale revision updates/deletes. Component tests exercise explicit save, confirmed deletion, retained drafts, unavailable storage and retry. Installer tests cover success, unsupported browsers, root-scope refusal, redundant/failed workers, stalled installation timeout and listener cleanup.

Production tests verify CRUD/reload, creation timestamp preservation, delete cancellation/confirmation, combined search/title order, unsaved draft gates, malformed records, unavailable IndexedDB and quota failures preserving both drafts and the prior committed record.

At **375, 768 and 1440 pixels**, tests verified keyboard skip-link focus, no document overflow, no unexpected console/page/request failures, successful production rendering, and **zero axe violations** under WCAG 2 A/AA and 2.1 A/AA tags. The actual screenshots `notes-{375,768,1440}.png` and offline proof were visually inspected. These checks do not establish full WCAG conformance or every browser/storage implementation.

## Issues found and resolved

- Delayed animation-frame focus after note creation could steal rapidly typed input; focus now runs at the selected-note layout boundary.
- A caught DOMException was losing quota detail through cross-realm Error checks; the original failure is retained.
- A never-rejecting service-worker readiness promise could mask failed installation. The app now observes activation/redundancy, bounds stalled activation and cleans listeners/timers.
- The first real offline reload exposed preview-server `Vary: Origin` differences between precache and module requests. Known same-origin manifest asset lookups now ignore Vary; the complete offline sequence passed afterward.
- Automated checks identified muted metadata contrast; those colors were darkened and all three final scans passed.

## Build measurements and release boundary

Actual Vite output: HTML **0.63 kB** / gzip **0.39 kB**; CSS **12.10 kB** / gzip **3.43 kB**; JavaScript **233.42 kB** / gzip **73.18 kB**. Generated service worker: **1,360 bytes**. No Lighthouse score or universal performance claim is made.

Remote publication, matching Actions, HTTPS behavior and shared portfolio/index integration remain separate release-owner verification steps. Personal documentation review, walkthrough and independent practice remain pending.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](release.md). Application status is **Implemented**; personal learning remains pending.
