# Learning guide — personal work pending

Read `notes.ts` model/validators, then its open/read/write/remove transactions. Trace App's saved-state versus draft-state boundary. Read `offline.ts`, the generated worker builder and the real offline Playwright test. Finish with CSS responsive rules and workflow deployment gating.

## Prediction exercises

- Disconnect before first installation. What cannot load, and why?
- Wait for Offline ready, save a note, disconnect and reload. Which resources come from Cache Storage and which data comes from IndexedDB?
- Save two revisions with the same wall-clock timestamp. What distinguishes them?
- Change the clock backwards. What happens to updatedAt?
- Open two tabs, edit the same saved revision and save both. Which transaction rejects?
- Corrupt one record. Why does the app pause instead of showing only valid records?
- Hit quota while saving. Which text remains visible and what survives a reload?

## Debugging exercises

Use synthetic notes and a disposable branch. Inspect Application > IndexedDB and Cache Storage while stepping through a save. Replace one record with an invalid shape, observe the error, then restore the synthetic record manually. Change the worker cache prefix in a disposable build and explain why broad cache cleanup would threaten other GitHub Pages projects. Remove transaction revision validation and identify the stale-write test that fails.

## Interview questions

- Why resolve on transaction completion instead of request success?
- How do app-shell caches and IndexedDB serve different purposes?
- Why can TypeScript not guarantee a stored record's runtime shape?
- What does service-worker scope protect, and why also inspect request origin/path?
- How should an app communicate unsaved state and quota failure?
- What can browser eviction invalidate in an offline-first promise?
- Why is conflict rejection different from collaboration or synchronization?

## Reserved independent challenge — not implemented

Add validated JSON import/export with a preview, explicit duplicate/conflict choices and atomic application. Never silently overwrite notes. Define version compatibility, malformed records, size limits, cancellation and collision handling. Add focused tests before marking the change personally complete.

Documentation review, personal code walkthrough and independent change flags remain false. Test evidence does not claim learning completion or mastery.
