# Profile data foundation

This is a design and interchange layer for the existing single-profile editor. It does not connect the site to a database or provide accounts. The SQL is a draft for a disposable local PostgreSQL environment. A shared deployment requires a separate implementation and review of account ownership and access controls.

## Decisions

- Keep the HTML, CSS and JavaScript editor and existing browser storage unchanged.
- Store identity fields and interests on a profile version. Store education in its own one-to-one row.
- Store each collection as ordered rows belonging to a version. Position preserves the order in existing backups.
- Give each profile multiple numbered versions. A publication selects one version of that same profile through a composite foreign key. The editor exports drafts only and never creates publications.
- Keep partial dates as text because the current editor accepts a year, month or full date. Application validation retains the existing date rules.
- Use UUIDs as row identifiers. Snapshot IDs are local references generated on export and are not account identifiers.
- Treat saved revisions as append-only in the future application. The draft schema does not enforce immutability or allocate revision numbers concurrently. Those decisions remain for database integration.

## Tables

| Table | Relationship | Content |
| --- | --- | --- |
| profiles | Parent of versions | Identifier and timestamps |
| profile_versions | Many per profile, unique revision per profile | Name, headline, location, biography, interests |
| education | One per version | Institution, department, degree, start and expected end years |
| skills | Many per version | Name, category, level |
| projects | Many per version | Description, status, category, project details, repository, featured flag |
| certifications | Many per version | Name, issuer, date, description, URL |
| achievements | Many per version | Name, date, description |
| experiments | Many per version | Name, status, description |
| professional_links | Many per version | Name and URL |
| publications | At most one per profile | Selected version and publication time |

All rows carry creation and update timestamps. The migration updates the latter when a row changes. Deleting a profile cascades through its versions and their records. Deleting a selected version also removes its publication reference. Collection positions are unique within a version. The profile and revision indexes follow from their unique constraints.

## Existing data mapping

The editor's name, headline, location, bio and interests map to profile_versions. Institution, department, degree, start and end map to education, with missing years represented as null. The links collection maps to professional_links. Other collections keep their field names. Row identifiers and timestamps are generated for the exported snapshot.

## Local snapshot workflow

1. Keep a copy of the existing Export JSON backup.
2. Open Edit profile and select Export draft snapshot to download a relational representation of the saved profile.
3. To restore it, select Import JSON, choose the snapshot, review the preview and confirm replacement of the browser workspace.
4. Import does not publish data or contact a database. Existing version 1 and legacy JSON backups continue to work.

The adapter accepts one profile, one version, one education row and no publications. It rejects inconsistent references, duplicate positions, unknown fields and invalid profile values. It does not merge records. Export creates new local identifiers on each run. Files larger than 2 MB cannot be imported. If a relational export exceeds that limit, use Export JSON.

## Local schema review

The draft migration is 001_profile_records.sql. It targets PostgreSQL 13 or later. In a disposable local database, a developer can run it followed by checks.sql using psql with error stopping enabled. These files have not been applied to a hosted project.

The schema has no account ownership mapping or access policies. It is incomplete for a multi-user deployment. A qualified implementation team must complete that separate work before connecting a shared database or enabling publication.

## Migration risks

Existing browser data stays where it is until the user explicitly imports a file. Older backups with unsupported fields or invalid dates must be corrected in a copy. The relational snapshot represents the current editor's single education record and one draft, so it cannot restore a multi-version database or publication history. Future database integration needs a transactional save strategy and a decision about retaining revisions.
