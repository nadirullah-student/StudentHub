# StudentHub

## v2 data foundation preview

The feature branch adds a reversible draft snapshot and a local PostgreSQL
schema draft. The site continues to use browser-local storage. Accounts and
hosted database integration are not implemented. See the
[data foundation guide](docs/data-model/README.md) for mapping, migration
limits and local schema checks.

Run the additional checks with `node --test snapshot-tests.cjs`. When changing
frontend assets for a release, update the shared version query in
`index.html` so browsers fetch the matching files.

A responsive, single-profile student identity workspace built with HTML, CSS and JavaScript. The published default profile is in `data.js`.

## Run locally

From the project directory:

    python -m http.server 8000

Visit http://localhost:8000. No package installation or build step is required.

## Use the workspace

- Browse the overview, academic record, projects, skills and professional sections.
- Select **Edit profile** to change identity and education details.
- Use the actions on Skills, Projects, Certifications, Achievements, Experiments and Contact to add or manage records directly. Individual skills and projects also have an Edit action. Changes remain in the current browser.
- Select **Edit records** in the profile dialog to edit projects, skills, credentials, achievements, experiments and links. **Apply record** updates the draft. **Save all records** saves it with any profile changes entered before opening the record editor.
- Open **Resume** and select **Print / save PDF** for the A4 print layout.
- Export JSON for a backup and import it to restore a workspace. Import shows a confirmation before replacing the current workspace. Browser edits are local to the current browser and origin.
- Use the skip link to reach the main content with a keyboard. Escape closes the mobile navigation menu.

## Publish the default profile

Save your edits, reopen **Edit profile** and select **Export published data.js**. Replace the repository's `data.js` with the downloaded file. Review the profile before publication because the file becomes public.

The repository can be hosted with GitHub Pages from the main branch root. Include `index.html`, `styles.css`, `data.js`, `profile-data.js`, `views.js` and `app.js`. Changes to the publishing branch are picked up by Pages. See the [GitHub Pages guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Backups and concurrent tabs

**Export JSON** downloads a readable version 1 backup with a timestamp and the complete profile. **Import JSON** accepts version 1 and older raw StudentHub profile exports. It validates the file and shows a preview before replacement. Files and complete exports are limited to 2 MB.

When another tab changes the workspace, StudentHub warns you before saving over it. Save your draft to capture it, then choose **Download draft** and **Load latest**. You can restore the downloaded draft through Import JSON when you are ready to replace the workspace. A recovered draft exists in the current tab until downloaded or discarded. Loading the latest workspace can also capture a valid open draft.

If saved data cannot be read, download the original data from the recovery notice before allowing replacement. Replacement occurs only on a successful save. Keep backups outside the browser.

## Tests

Run with Node.js:

    node --check app.js
    node --check profile-data.js
    node tests.cjs
    node transaction-tests.cjs

Profile updates are committed only after browser storage succeeds. Failed saves keep the editor open with an error. See [the persistence report](TRANSACTION-REPORT.md) for recovery and limitations.

The checks use a simulated document and cover rendering, editing, persistence, validation, backup round trips, recovery and cross-tab conflicts. They do not replace browser or print testing.

## Scope and limitations

The app has one published profile and browser-local editing. Browser storage can be cleared and does not synchronize across devices. Keep a JSON backup of important edits. Versioned backups and strict validation are available. See the reliability report for compatibility and recovery guidance.

Engineering Lab links to Experiments. AI Interests records interests and does not run an AI service. Multi-user accounts, recruiter discovery, shared storage and AI recommendations are planned. The initial skill levels are illustrative and should be confirmed by the profile owner.

No application-security assessment or security testing was performed in this phase. Browser-local data is not a substitute for a shared account service.

See [ENGINEERING.md](ENGINEERING.md) for the audit and technical decisions.


## Phase 2 system design

See the [Phase 2 design package](docs/phase-2/README.md) for proposed requirements, architecture, data model, user flows, interface design, API contract and verification plan. The shared service remains planned.



