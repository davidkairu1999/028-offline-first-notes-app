# Architecture and decisions

`notes.ts` owns Note contracts, timestamp/UUID/content validation, pure edits/search/sort, IndexedDB opening, transaction reads/writes/deletes and error translation. `App.tsx` owns the selected note, draft fields, filters, load/save status and online/offline event listeners. `offline.ts` registers only the production project scope. `scripts/build-sw.mjs` builds the precise static-file manifest and worker after Vite emits hashed assets. `styles.css` supplies the blue-gray notebook identity and responsive list/editor layout.

## Durable transaction boundary

Database `project100-028-notes` opens at schema version 1 with a `notes` object store keyed by `id`. Upgrade creates that store when needed and never deletes records. Connections close on version changes and component cleanup. Blocked upgrades, open errors, unavailable IndexedDB and failed transactions are reported.

Each note contains a UUIDv4, bounded title/body, canonical UTC ISO creation/update times and a positive safe-integer revision. Updates preserve creation/ID, increment revision and never move update time backwards if the device clock regresses. Equal timestamps are allowed; revision identifies committed versions.

`readNotes` validates every returned record. If any is malformed, the read rejects and editing is paused instead of silently dropping records. Create checks absence and adds inside one readwrite transaction. Edit reads the existing record, validates expected revision and creation time, then puts the next version in that same transaction. Delete checks the current revision before deleting. Promises resolve on **transaction completion**, not merely request success. Transaction aborts reject and preserve previous committed data.

Unlike a localStorage snapshot check, IndexedDB readwrite transaction scheduling serializes overlapping writes on this object store. Revision validation prevents stale update/delete replacement within that transaction. This is conflict rejection, not remote collaboration or automatic merging.

## Draft model

The saved Note array is separate from title/body draft fields. Typing does not write. Save validates, commits, then updates saved state. On failure, the draft stays visible and the prior committed note remains. Switching notes or creating a note while dirty asks before discarding. Delete is always confirmed and identifies an unsaved draft when present. A beforeunload listener requests the browser's standard unsaved-change warning; browser policies can suppress this, so it is not a durability guarantee.

Search targets saved title/body; ordering supports newest updated, newest created, and English title collation, with UUID tie-breaking. Filtering does not discard the current editor draft. Notes are plain text; React never interprets their contents as HTML.

## Offline app shell

The build enumerates exactly `index.html` and emitted `.js`/`.css` assets, hashes their contents and writes `dist/sw.js`. The manifest contains paths resolved against `self.registration.scope`. Installation uses cache.addAll and completes before skipWaiting. Activation deletes only `project100-028-shell-` caches other than the current hash, then claims clients.

Requests are handled only when GET, same-origin and inside the exact project directory scope. Navigations receive the installed cached index. Only manifest-listed static assets receive a cache-first response. Canonical same-origin static lookups ignore Vary because preview servers may vary on Origin even for identical bundled files; arbitrary or dynamic resources never use this rule. Other requests are not intercepted, and no note content is cached. The installed shell is consistent within a build. A later service-worker install activates the next build and replaces only that project's previous cache. The worker's service URL is not itself precached.

Initial connectivity is required, as is successful installation. Registration refuses any base other than the project path. Installation observes activated/redundant worker states and uses a 20-second bound with listener/timer cleanup, so a failed cache install cannot leave readiness pending forever. Offline availability is not guaranteed after browser eviction. Development intentionally registers no worker; production preview and Pages are the verification environments.

## Accessibility and limitations

The notebook/list/editor have semantic labels, card-specific note buttons, a skip link, visible focus and explicit save state. Color is supplemented by text. The editor uses native input/textarea controls. On small screens the list stacks above the editor and becomes a bounded vertical region. The sample content and decorative paper artwork are local and fictional.

There is no encryption, backup, remote sync, markdown rendering, import/export, autosave, attachment system or full-text index. All note records are read into memory; this educational MVP suits modest collections. Automated axe/Chromium checks do not establish full WCAG conformance or every browser's storage behavior.
