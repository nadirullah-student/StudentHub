# StudentHub engineering notes

## Purpose and scope

StudentHub organizes a student's academic identity, skills and demonstrated work. The current release serves a single student profile. Students and viewers can browse the showcase. A visitor can edit a private browser copy. Publishing changes requires updating the site's data file.

Recruiter discovery, university integrations, multi-user accounts and AI recommendations remain future capabilities.

## Functional requirements

| ID | Requirement | Release |
| --- | --- | --- |
| F01 | Show identity, academic summary and featured projects | Implemented |
| F02 | Browse projects by status and inspect details | Implemented |
| F03 | Group skills by category and descriptive level | Implemented |
| F04 | Record education, certifications, achievements and experiments | Implemented |
| F05 | Edit, export and import profile records | Implemented locally |
| F06 | Print a profile resume | Implemented |
| F07 | Publish updated default profile data | Manual export and static deployment |
| F08 | Share accounts and discover students across devices | Planned |

## Quality goals

The interface should remain readable on narrow and wide screens. Navigation should work with a keyboard. Content should remain usable without external font or script services. Local changes should survive a page reload when browser storage is available. Data export should provide a portable backup.

## Architecture

    Browser
      ├─ index.html       application shell
      ├─ styles.css       responsive visual system
      ├─ data.js          published default profile
      └─ app.js           views, navigation and record editing
            └─ localStorage  browser-specific workspace

Static hosting keeps deployment simple and avoids a running server for this release. The trade-off is that browser changes remain local. The published data file provides a common starting point for all visitors.

## Data relationships

    Profile
      ├─ Education (one summary)
      ├─ Skills (many)
      ├─ Projects (many)
      ├─ Certifications (many)
      ├─ Achievements (many)
      ├─ Experiments (many)
      └─ Professional links (many)

The current representation is a JSON-compatible profile object. A future shared database can separate these collections into related records.

## Main user flows

1. Open Overview, select a featured project and inspect its details.
2. Open Edit profile, update identity fields and save. Changes persist in the browser when storage is available.
3. Open Edit profile and choose Edit records. Select a collection, add or update records and save the draft.
4. Export JSON for backup or export data.js for publication. Follow the README deployment procedure to update the public default.

## Technical decisions

### TD01 — Dependency-free static application

Native browser APIs support this first release with minimal setup. The application uses hash navigation so static hosts can serve every view from one entry point. A component framework may become useful as shared workflows grow.

### TD02 — Local workspace persistence

Browser storage supports an inexpensive individual workspace. It has capacity limits and can be cleared by the browser. A shared database remains necessary for collaborative and multi-device workflows.

## Verification and expansion

The included Node checks exercise initial rendering and navigation with a simulated document. Manual browser checks cover visual layout, editing, persistence, file transfer and printing. Automated end-to-end browser coverage remains future work.

The next product milestone is a shared profile service with multiple student records. Define ownership, publication states and account requirements before implementation. Recruiter discovery and AI assistance should follow validated student workflows.
