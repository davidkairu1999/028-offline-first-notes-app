# Project 028 — Offline-First Notes App

**Papertrail** is a local React/strict TypeScript notebook with IndexedDB transactions and a narrowly scoped offline app shell. It works offline **after the initial online load and successful service-worker installation**. Notes are stored only in the current browser and saved explicitly.

![Actual running notes application](docs/screenshots/notes-1440.png)

## Install and run

Use Node.js **24.22.3** (`.nvmrc`) and npm, without global changes.

```sh
npm ci
npm run dev
```

Development is network-only. To verify offline behavior, use a production build:

```sh
npm run build
npm run preview
```

Open `/028-offline-first-notes-app/` on the preview server. Wait for **Offline ready** before disconnecting. The service worker requires HTTPS or a browser-trusted localhost context.

## Verify

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm audit
```

Vitest uses fake-indexeddb for isolated transaction tests. Playwright uses real Chromium IndexedDB and service workers against production preview on port 4228. It simulates offline network conditions, reloads, edits and saves offline, reloads again, and returns online. `PLAYWRIGHT_BASE_URL` can test an already deployed repository URL.

## Implemented

- Create, edit and confirmed delete; stable UUIDs and UTC creation/update timestamps.
- Explicit Save note, visible unsaved/saved/failure states and draft-discard confirmation.
- Text search and deterministic updated/created/title ordering.
- Versioned project-specific IndexedDB with validated records and atomic read/write transactions.
- Revision checks to reject stale cross-tab update/delete attempts.
- Retained drafts and previous saved records on quota/write failures; paused editing when reads are unavailable or malformed.
- Project-scoped service worker and content-hashed, versioned app-shell cache.
- Keyboard controls, semantic labels, responsive views, system fonts and locally generated decorative artwork.

## Storage and scope

Database: `project100-028-notes`, schema version `1`, store `notes`.
Service-worker scope: `/028-offline-first-notes-app/`.
Cache prefix: `project100-028-shell-` plus the production content hash.

The worker precaches only this build's index/JS/CSS, handles only GET requests in its own scope, and deletes only obsolete caches with its exact project prefix. It does not register at the portfolio root or manage another project's data.

Notes are **unencrypted**, not backed up and not remotely synchronized. Browser eviction, clearing site data, private browsing or device loss can remove them. Save before closing; unsaved edits live in memory. Use fictional content in public demonstrations. No account, backend, imports/exports, external scripts or analytics are present. A note title is 1–120 characters; body limit is 50,000 characters. Database size remains browser-quota limited.

## Documentation

[Architecture](docs/architecture.md) · [Verification](docs/verification.md) · [Demo](docs/demo.md) · [Learning](docs/learning-guide.md) · [Project report](docs/project-report.md)

Reserved independent challenge — **not implemented**: validated JSON import/export with preview and explicit conflict handling. Never silently overwrite notes. Personal review, walkthrough and independent practice remain pending.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](docs/release.md). Application status is **Implemented**; personal learning remains pending.
