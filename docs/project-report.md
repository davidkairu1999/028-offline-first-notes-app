# Project 028 — Offline-First Notes App

**PASS — Implemented. Personal learning remains pending; this is not Completed.**

Verification date: 2026-12-02.

## Published application evidence

- Public repository: [028-offline-first-notes-app](https://github.com/davidkairu1999/028-offline-first-notes-app).
- Verified application commit: [`db3fb000eed2cf9c697c12f6e7535861b461585e`](https://github.com/davidkairu1999/028-offline-first-notes-app/commit/db3fb000eed2cf9c697c12f6e7535861b461585e).
- Matching successful validation/deployment: [GitHub Actions run 46925253365](https://github.com/davidkairu1999/028-offline-first-notes-app/actions/runs/46925253365).
- Verified live HTTPS demonstration: [Offline-First Notes App](https://davidkairu1999.github.io/028-offline-first-notes-app/).
- The full 10-test browser suite passed against this live site on 2026-12-02, including project-specific functionality and responsive accessibility.

The application commit above identifies the tested implementation. Later documentation-only checkpoints do not change that implementation. The consolidated batch release ledger records each final published HEAD and its matching workflow, plus the separate portfolio and master-index release SHAs.

## Implemented scope

An offline-first notebook with explicit saves, transactional IndexedDB persistence, conflict-aware revisions, and a scoped cached app shell. Offline use requires successful initial installation; personal learning remains pending.

Technologies: React 19, Strict TypeScript, Vite, CSS, Vitest, React Testing Library, Playwright, axe-core, ESLint, GitHub Actions, IndexedDB, Service Workers, Cache API, fake-indexeddb.

## Architecture

A validated note model separates committed records from editable drafts. IndexedDB readwrite transactions check revisions before mutations and resolve on transaction completion. A generated content-hashed worker caches only the app's static manifest under its exact repository scope.

## Engineering challenges

- Retaining drafts and committed data during unavailable storage, quota aborts, malformed records, and stale edits.
- Proving actual offline reload, editing, saving, and recovery after successful app-shell installation.
- Handling failed or stalled worker activation while preserving unrelated applications and caches.

## Technical decisions

- Keep explicit saves and transaction revision checks rather than advertising autosave or automatic conflict merging.
- Separate note data in IndexedDB from narrowly scoped static assets in Cache Storage.
- Observe worker activation with a bounded failure path; leave validated JSON import/export for independent practice.

## Verification evidence

- 30 unit/component tests in 3 files and 10 production Chromium tests passed.
- V8 coverage: 90.84% statements, 84.40% branches, 86.07% functions, and 96.50% lines.
- Actual offline reload/edit/save/reload and online recovery passed; unrelated-cache preservation and scope isolation verified; zero axe violations at 375/768/1440px.
- Clean install, lint, strict typecheck, production build, and audit passed with zero reported dependency vulnerabilities.

All required local commands ran: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`, `npm audit`. Coverage is measured unit/component coverage within each documented source scope; browser-only behavior is additional evidence. Automated accessibility checks do not establish full WCAG compliance.

Actual functioning-application screenshots: [375px](screenshots/notes-375.png) · [768px](screenshots/notes-768.png) · [1440px](screenshots/notes-1440.png).

## Documentation

[Setup](../README.md), [architecture](architecture.md), [verification and production asset sizes](verification.md), [demo](demo.md), [learning guide](learning-guide.md), [release checkpoint](release.md).

## Limitations

Offline use requires initial connectivity and successful app-shell installation. Browser storage can be evicted and is unencrypted. There is no remote synchronization or backup.

## Reserved independent challenge

Add validated JSON import/export with preview and explicit conflict handling; never silently overwrite notes. **Unimplemented and reserved for the learner.**

- Pending personal review: IndexedDB schema versions, transaction completion, runtime validation, and revision conflicts.
- Pending personal walkthrough: scoped worker installation, cache isolation, offline verification, and retained drafts.
- Pending independent practice: validated JSON import/export with preview and explicit conflict handling.

Documentation review: **pending**. Personal code walkthrough: **pending**. Independently implemented change: **pending**. No personal mastery or real commercial impact is claimed.

## Evidence-based draft résumé bullet

Built offline-first notes app using React and strict TypeScript; a validated note model separates committed records from editable drafts. IndexedDB readwrite transactions check revisions before mutations and resolve on transaction completion. A generated content-hashed worker caches only the app's static manifest under its exact repository scope. Verified with 30 unit/component tests, 10 production-browser tests, responsive accessibility scans and a successful GitHub Pages deployment. This draft describes engineering evidence, not completed personal study.
