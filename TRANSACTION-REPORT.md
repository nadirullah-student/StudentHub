# StudentHub v1.1 reliability report

## Root causes

The previous transactional commit path protected the active profile from failed storage writes. Validation accepted extra properties and malformed dates and links. Backups lacked a version, and tabs could save an older snapshot over a newer one.

## Files changed

- `profile-data.js` defines validation, normalization and backup handling.
- `app.js` retains transactional commits and adds conflict detection, draft recovery and versioned import and export.
- `index.html` loads the data contract and presents conflict controls. `styles.css` respects hidden controls.
- `tests.cjs` and `transaction-tests.cjs` cover the contract and failure paths.
- `README.md`, `ENGINEERING.md` and this report document the behavior.

## Profile contract

Name is required. Other identity fields are optional strings with field-specific limits. Start and expected graduation use four-digit years from 1900 to 2199, with graduation on or after the start. Interests contain up to 50 nonempty strings of at most 120 characters.

Skills, projects, certifications, achievements, experiments and links each allow up to 200 records. Every record needs a name. Each collection accepts only its declared fields. Text fields have individual limits, project featured values are booleans, and links require a URL or email address. Project repositories and certification URLs accept HTTP or HTTPS URLs. Dates accept YYYY, YYYY-MM and YYYY-MM-DD with calendar checks. English month names followed by a year normalize to YYYY-MM. The complete formatted backup must fit within 2 MB.

The identity fields are name, headline, institution, department, degree, start, end, location and bio, plus interests. Name, department and degree have limits of 160 characters, headline, institution and location have limits of 200, and bio has a limit of 4,000.

| Collection | Supported fields |
| --- | --- |
| Skills | name, category, level |
| Projects | name, category, status, description, problem, objectives, technologies, functionality, repository, lessons, featured |
| Certifications | name, description, issuer, date, url |
| Achievements | name, description, date |
| Experiments | name, description, status |
| Links | name, url |

Record names allow 160 characters, categories and statuses 120, levels 80, issuers 200, technologies 1,000 and URLs 2,048. Descriptive fields allow 4,000 characters. Date input allows 40 characters before normalization.

## Backups and recovery

Exports use `studenthub-profile`, version 1, an ISO timestamp and the complete validated profile. Legacy raw profile exports remain supported. Missing optional fields receive empty defaults. Unknown fields and invalid values are rejected with a field-specific message so meaningful data is not silently dropped. Older free-form dates, invalid URLs or unsupported fields may require correction in a copy of the backup before import.

Import checks the file name, type, size, JSON, version and full profile. A preview requires explicit confirmation. Replacement uses the same commit path as edits. A failed import leaves the saved and active profiles unchanged. If stored data cannot be read, the original remains available for download. The user must acknowledge replacement before a successful save can replace it.

## Cross-tab behavior

The exact stored JSON string is the snapshot identifier. Storage events warn other tabs of changes. Immediately before writing, the app compares the current stored value with the snapshot used by the editor. A mismatch rejects the save and retains a downloadable draft. Loading the latest workspace can capture a valid open draft first. Drafts are held in memory in that tab until downloaded or discarded.

The comparison and write are separate operations. Two tabs can still write between those operations and the last write can win. Browser storage can be cleared, unavailable or full. There is no cross-device synchronization or shared account service.

## Verification

Run `node --check app.js`, `node --check profile-data.js`, `node tests.cjs` and `node transaction-tests.cjs` from the repository root.

The Node suites cover simulated rendering, editing, deletion, failed writes, invalid profiles and backups, legacy migration, conflict detection and recovery. A local browser preview verified profile editing, skill creation and editing, project creation and removal, JSON export and confirmed import, invalid-version rejection, a simulated storage failure, mobile navigation at 390 px, and a two-tab conflict with the draft still visible. Draft download and loading the latest workspace were covered by Node tests, but browser verification of those actions was incomplete. No Playwright dependency was added.

## Next phase

Expand automated browser coverage for file workflows, responsive navigation and storage failures. Evaluate shared storage separately if cross-device collaboration becomes a requirement. No backend or account service is implemented.
