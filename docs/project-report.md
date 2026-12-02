# Project 028 — Offline-First Notes App

Date: 2026-12-02. Status: LOCAL QA PASS; PUBLICATION PENDING. Personal learning remains pending.

## Implemented scope

Papertrail: React/strict TypeScript notes with UUIDs, UTC timestamps, search/sort, explicit saves, confirmed deletion, retained drafts and IndexedDB schema1 transactions. Runtime validation preserves malformed records; revision guards reject stale edits/deletes. A generated, content-hashed service worker caches only this project's app shell and activates under its repository scope.

## Engineering decisions

Separate saved records from editable drafts; resolve durable operations on transaction completion; make conflicts visible. Keep app-shell resources in narrowly scoped Cache Storage and notes in IndexedDB. Require successful first online installation before promising offline operation. Use plain text, local artwork, no remote service and synthetic demonstrations.

## Evidence and publication

All seven required local commands passed. Vitest30 tests in3 files; V8 statements90.84%(258/284), branches84.40%(157/186), functions86.07%(68/79), lines96.50%(138/143). Playwright10 tests passed, including actual offline reload/edit/save/reload/online recovery and unrelated-cache/scope isolation. Zero axe findings, overflow or unexpected browser errors at375/768/1440px. Audit0 known findings. Build JS233.42kB/gzip73.18kB;CSS12.10kB/gzip3.43kB;worker1360bytes. Repository, final SHA, matching workflow, verified live URL, portfolio integration and master-index update are pending release-owner verification. See verification.md for actual measured results and demo.md for reproducible steps/screenshots.

## Draft résumé evidence

“Built an offline-first React notebook with transactional IndexedDB persistence, runtime schema validation, conflict-aware revisions and a scoped service-worker app shell; verified offline reload and editing with browser network simulation.”

This describes implemented engineering evidence, not personal mastery, production adoption or universal browser guarantees.

## Pending challenge and limitations

Reserved, not implemented: validated JSON import/export with preview and explicit conflict handling; never silently overwrite notes. Personal review, walkthrough and independent change remain pending. Initial loading needs connectivity; browser eviction can remove data/caches. Notes are unencrypted, unbacked-up and not remotely synchronized. No autosave or large-dataset optimization is advertised.
