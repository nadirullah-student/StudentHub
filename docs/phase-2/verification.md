# Implementation and verification plan

## Proposed sequence

1. Resolve the open product and hosting decisions.
2. Define the concrete data schema and API payloads from the design package.
3. Implement profile revisions and publication in a local development environment.
4. Connect the editor and public profile views to the application service.
5. Add the directory and filters.
6. Test the complete save, publish, browse, export and restore flows.
7. Select hosting and confirm deployment costs before a shared release.

## Acceptance matrix

| Requirement | Planned check |
| --- | --- |
| F01–F03 | Save a profile with multiple records, reopen it and compare the values. |
| F04 | Publish revision A, save revision B and confirm the public view still shows A. |
| F05–F06 | Browse and filter a directory containing distinct published profiles. |
| F07 | Inspect the A4 print preview with empty and populated optional sections. |
| F08 | Export a workspace, restore it in a test workspace and compare the records. |
| Q01–Q02 | Navigate and edit using a keyboard at phone, tablet and desktop widths. |
| Q03 | Simulate a failed save and a concurrent revision; verify the draft remains available. |
| Q04–Q05 | Run module and API tests, then record provider limits and estimated costs. |

These are planned checks for the shared release. They have not been executed against a backend.

## Open decisions

| Decision | Why it matters |
| --- | --- |
| Account lifecycle and ownership | Determines how a student establishes and maintains a workspace. |
| Publication and withdrawal policy | Defines when a public profile appears and how it can be withdrawn. |
| Revision retention | Determines how much history is kept and how restoration works. |
| Hosting and database provider | Determines operating limits, cost and deployment procedure. |
| Shared-release privacy and security assessment | Requires a separate qualified review before production use. |

## Migration from the current site

Keep the existing static site available during development. Use the existing JSON profile structure as a reference for a future import adapter. Verify imported records against the source before publication. No existing browser data is migrated by this design package.
