# Architecture

## Current system

~~~mermaid
flowchart LR
  Visitor[Browser] --> Site[Static StudentHub files]
  Site --> Default[Published data.js]
  Visitor --> Local[Browser-local workspace]
~~~

GitHub Pages serves the static files. Browser edits remain on the device and are published manually by updating the default data file.

## Proposed shared release

~~~mermaid
flowchart LR
  Student[Student browser] --> UI[Web interface]
  Visitor[Visitor browser] --> UI
  UI --> API[Application API]
  API --> Profiles[Profile module]
  API --> Directory[Directory module]
  Profiles --> DB[(Relational database)]
  Directory --> DB
~~~

The web interface remains a separate presentation layer. A single application service owns profile operations and directory queries. A relational database stores profiles and their related records. The diagram omits provider-specific infrastructure.

## Module responsibilities

| Module | Responsibility |
| --- | --- |
| Web interface | Navigation, editing, feedback, public profile and resume presentation |
| Profile module | Profile records, draft versions, publication and workspace export |
| Directory module | Browse and filter published profiles |
| Persistence layer | Store and retrieve records and published versions |

## Decision records

### ADR 01 — Keep a single application service

The first shared release has closely related operations. One service with separate modules keeps development and deployment manageable. Revisit service boundaries if independent workloads justify the cost.

### ADR 02 — Use a relational data model

Profiles contain related collections and benefit from explicit relationships. The proposed model supports structured queries and consistent updates. Select the database provider during implementation planning.

### ADR 03 — Separate draft and published versions

Editing should not immediately change what visitors see. A published snapshot records the selected version. This adds storage and lifecycle decisions, but gives students a predictable publication flow.

### ADR 04 — Retain a lightweight frontend

The existing HTML, CSS and JavaScript views provide a useful starting point. Extract reusable view and data modules as shared workflows grow. Introduce a framework only if measured complexity warrants it.

### ADR 05 — Separate static and service hosting decisions

GitHub Pages can host the static interface. The proposed API and database need separate runtime and persistence arrangements. Evaluate free-tier quotas, availability, backups and operating costs before selecting providers.
