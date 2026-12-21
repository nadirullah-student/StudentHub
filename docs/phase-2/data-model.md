# Proposed data model

## Entity relationship diagram

~~~mermaid
erDiagram
  USER ||--o| PROFILE : owns
  PROFILE ||--o{ PROFILE_VERSION : contains
  PROFILE ||--o| PUBLICATION : exposes
  PROFILE_VERSION ||--o| PUBLICATION : selects
  PROFILE_VERSION ||--o{ EDUCATION : includes
  PROFILE_VERSION ||--o{ SKILL : includes
  PROFILE_VERSION ||--o{ PROJECT : includes
  PROFILE_VERSION ||--o{ CERTIFICATION : includes
  PROFILE_VERSION ||--o{ ACHIEVEMENT : includes
  PROFILE_VERSION ||--o{ EXPERIMENT : includes
  PROFILE_VERSION ||--o{ PROFESSIONAL_LINK : includes
  PROFILE_VERSION ||--o{ MILESTONE : includes
  USER {
    string id PK
    datetime created_at
  }
  PROFILE {
    string id PK
    string user_id FK
    string slug
    datetime created_at
  }
  PROFILE_VERSION {
    string id PK
    string profile_id FK
    int revision
    string name
    string headline
    text bio
    string location
    text interests
    datetime saved_at
  }
  PUBLICATION {
    string id PK
    string profile_id FK
    string version_id FK
    datetime published_at
  }
  EDUCATION {
    string id PK
    string version_id FK
    string institution
    string degree
    string department
    int start_year
    int expected_end_year
  }
  SKILL {
    string id PK
    string version_id FK
    string name
    string category
    string level
  }
  PROJECT {
    string id PK
    string version_id FK
    string name
    string category
    string status
    text description
    text technologies
    text problem
    text objectives
    text functionality
    text lessons
    string repository_url
    string demonstration_url
    boolean featured
  }
  CERTIFICATION {
    string id PK
    string version_id FK
    string name
    string issuer
    date completed_on
    string credential_url
    text relevant_skills
  }
  ACHIEVEMENT {
    string id PK
    string version_id FK
    string name
    text description
    date achieved_on
  }
  EXPERIMENT {
    string id PK
    string version_id FK
    string name
    string status
    text description
  }
  PROFESSIONAL_LINK {
    string id PK
    string version_id FK
    string label
    string url
  }
  MILESTONE {
    string id PK
    string version_id FK
    string title
    string category
    date occurred_on
    text description
  }
~~~

## Relationship rules

- A user may have one profile in the first shared release. Each profile has a stable, unique slug.
- A profile has multiple saved versions. A revision is unique within its profile.
- A publication selects one saved version belonging to the same profile. Each profile has at most one current publication.
- Child records belong to a version. Published versions remain unchanged when a later draft is edited.
- Skills use descriptive learning levels such as Exploring, Learning and Practicing. The interface should avoid unsupported proficiency percentages.
- Dates and links are optional where the student has no corresponding information. Expected graduation remains labeled as expected.

## Version lifecycle

~~~mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Saved: Save
  Saved --> Draft: Edit a new version
  Saved --> Published: Publish selected version
  Published --> Draft: Start further edits
~~~

The working editor may hold unsaved changes. Saving creates a revision. Publishing selects a saved revision for the public view. The details of version retention and withdrawal remain open decisions.

## Mapping from the current app

The existing profile object maps to a profile version and its child collections. The current education summary becomes one education record. Project problem statements, objectives, functionality and lessons can be added as optional text fields when the editor exposes them. Existing local backups remain useful for a future import flow.
