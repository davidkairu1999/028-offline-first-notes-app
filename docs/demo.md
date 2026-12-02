# Reproducible synthetic demonstration

1. Run `npm ci`, `npm run build`, and `npm run preview`. Open the repository-specific path, not the origin root.
2. Wait for **Offline ready**. Initial loading and installation need a connection.
3. Choose **Try a sample note**. It contains only clearly fictional content.
4. Edit its title/body. Observe Unsaved changes; choose Save note and wait for Saved on this device.
5. Reload and reopen the note to check persistence. Search and sort saved notes.
6. In DevTools or Playwright, disable network connectivity. Reload the project URL, reopen the note, edit, save and reload again. The app shell comes from its own service-worker cache, while note data stays in IndexedDB.
7. Re-enable connectivity and confirm Online. No server upload occurs; this is local data.
8. Cancel deletion first, then confirm deletion of a disposable synthetic note.

`e2e/notes.spec.ts` performs the offline sequence with `context.setOffline(true)` and checks actual persisted content after offline reload. It also checks cache isolation and another application path remaining uncontrolled.

## Actual screenshots

- [375px mobile](screenshots/notes-375.png)
- [768px tablet](screenshots/notes-768.png)
- [1440px desktop](screenshots/notes-1440.png)
- [Actual offline state after offline editing and reload](screenshots/offline-proof.png)

Do not put personal notes in public screenshots. The app has no remote sync, encryption or backup. Publication/Actions/live URL evidence belongs in the project report after release verification.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](release.md). Application status is **Implemented**; personal learning remains pending.
