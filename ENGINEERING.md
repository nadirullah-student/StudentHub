# StudentHub engineering report

## Version 1.1 reliability

`profile-data.js` defines the supported profile and record fields, length and collection limits, date and URL validation, and the versioned backup contract. See [the persistence report](TRANSACTION-REPORT.md) for details and limitations.

## Transactional persistence

Profile edits, record edits and removal, bulk updates and imports now share a commit path. See [the persistence report](TRANSACTION-REPORT.md) for the failure model, tests and remaining limitations.

## Phase 1 scope

The application remains a static, single-profile workspace. It uses hash navigation, a published default in `data.js`, and browser-local storage for edits. No backend or database was introduced.

## Initial functional audit

| Area | Observation | Action |
| --- | --- | --- |
| Navigation | All requested views existed. The lab empty state had no direct route to experiments. | Added a link to Experiments. |
| Records | Credential issuer, dates and experiment statuses were stored but omitted from their views. | Display optional metadata. |
| Resume | The resume omitted credentials, achievements, links and project technologies. | Added optional sections and an A4 print stylesheet. |
| Editing | Opening the record editor could discard unsaved profile fields. | Carry those fields into the record draft. |
| Maintainability | Resume and record markup were embedded in the main view switch. | Moved presentation helpers to `views.js`. |
| Testing | Existing checks covered simulated rendering, routing, filtering and storage. | Added resume, metadata and form normalization checks. |

## Architecture

    index.html
      ├─ styles.css       responsive and print presentation
      ├─ data.js          published profile
      ├─ profile-data.js  validation and backup format
      ├─ views.js         resume and record presentation
      └─ app.js           navigation, editing and persistence
           └─ localStorage

The static architecture keeps deployment simple. Each browser maintains its own edits. A published data file supplies the common starting profile.

## Feature status

Implemented: profile and record editing, navigation, project filters, optional record metadata, resume printing, JSON backup and restore, and manual publication of the default profile.

Partial: Engineering Lab points to Experiments. Journey uses the education timeline. Browser-local storage provides no cross-device synchronization. Imports validate complete profiles and the Node tests cover backup round trips. Cross-tab conflict detection is best effort.

Planned: shared profiles, account workflows, recruiter discovery and AI-assisted recommendations. These require a separate product and architecture decision.

## Verification

`node tests.cjs` exercises simulated rendering and navigation, filtering, local persistence, resume sections, record metadata and form normalization.

Local browser preview verified the resume view, project status filtering, carrying profile edits into the record editor, saving and persistence after reload. The print dialog, full responsive breakpoint matrix and import/export round trips were not automated.

No application-security review or security testing was performed. This report provides no security assurance. Browser-local data can be lost when browser storage is cleared.

## Next steps

Expand browser coverage for keyboard navigation, responsive layouts and print behavior. Review the data model and publication requirements before considering a shared backend.

## Follow-up

The import flow now previews the incoming profile and requires confirmation before replacing the current workspace. Keyboard navigation includes a skip link, focus on the main region after route changes, and Escape to close the mobile menu.

The Node checks cover the confirmation behavior and Escape handler using a simulated document. Full browser automation for file import and responsive keyboard navigation remains outstanding.

## Contextual editing

Section actions open the corresponding record editor. Skills and projects also expose individual edit actions. The focused editor saves one record at a time and asks for confirmation before removal. The full record editor remains available for managing several records in one draft.


## Phase 2 system design

See the [Phase 2 design package](docs/phase-2/README.md) for proposed requirements, architecture, data model, user flows, interface design, API contract and verification plan. The shared service remains planned.



