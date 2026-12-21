# Transactional profile persistence

## Root cause

Profile forms, quick record edits, deletion, bulk edits and imports changed the active profile before attempting a browser storage write. A failed write left the in-memory view different from the saved workspace. Some dialogs also closed after failure.

## Strategy

`commitProfile` clones the committed profile, applies the requested change to the draft, validates the candidate and serializes it. It constructs a detached snapshot from that serialization, writes the serialized data to browser storage, and only then replaces the active profile. A failed step returns without changing the active profile.

The profile form, quick record editor, removal confirmation, bulk record editor and import confirmation all use this path. Education, timeline and interests share the profile form. All record categories share the record editor paths. Failed saves leave the dialog open with an inline explanation and the current draft available for retry.

Import validates the file before showing the replacement confirmation. It uses the same commit path on confirmation. Existing JSON backups remain supported when they include a name, skills and projects. Optional collections default to empty lists. Invalid record shapes produce an explanation.

If previously saved data cannot be read, the app offers the original data for download and blocks replacement until the user explicitly allows it.

## Files

- `app.js` centralizes commits, validates profile fields and records, and retains failed drafts.
- `index.html` and `styles.css` present the recovery notice and inline errors.
- `tests.cjs` updates the existing persistence check.
- `transaction-tests.cjs` exercises successful saves, failed writes, quota errors, invalid input, serialization failure, import, export and recovery.
- `README.md` and `ENGINEERING.md` document the behavior and verification.

## Verification

Run from the repository root:

    node --check app.js
    node tests.cjs
    node transaction-tests.cjs

The transaction tests use a simulated browser document and storage. A separate local browser fixture rejected storage writes and confirmed the profile editor stayed open with the draft and error visible. Closing it left the committed profile unchanged. The fixture is not part of the published application.

## Limitations and data-loss risks

Browser storage can be cleared or become unavailable. Keep a JSON backup of important work. Separate tabs can still overwrite each other's changes because this single-profile application has no cross-tab revision coordination. An unreadable stored value can be downloaded before the user allows a replacement. A successful save after that acknowledgement replaces it.
