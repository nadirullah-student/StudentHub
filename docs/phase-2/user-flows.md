# Use cases and user flows

## Use cases

~~~mermaid
flowchart LR
  Student[Student] --> Edit((Edit profile))
  Student --> Save((Save draft))
  Student --> Publish((Publish version))
  Student --> Backup((Export workspace))
  Visitor[Visitor] --> Browse((Browse directory))
  Visitor --> View((View published profile))
  Visitor --> Resume((Print resume))
  Browse --> View
  View --> Resume
~~~

## Student editing flow

1. Open the profile workspace and load the latest saved draft.
2. Edit identity, education or a collection of records.
3. Save the draft and show a success message with the saved revision.
4. If saving fails, keep the editor contents and offer a retry.
5. Preview the saved version before publishing.

## Publication sequence

~~~mermaid
sequenceDiagram
  actor Student
  participant UI as Web interface
  participant API as Application service
  participant DB as Persistent store
  Student->>UI: Select saved revision
  UI->>API: Request publication
  API->>DB: Find selected revision
  DB-->>API: Revision and records
  API->>DB: Set current publication
  DB-->>API: Publication saved
  API-->>UI: Public profile URL
  UI-->>Student: Show published link
~~~

## Visitor flow

1. Open the directory.
2. Select a skill or category filter and review matching profiles.
3. Open a profile and inspect its projects, education and credentials.
4. Open the printable resume or return to the directory.

## Interface states

| State | Expected presentation |
| --- | --- |
| Loading | Show a progress indication while a request is pending. |
| Empty | Explain that no matching records exist and offer to clear filters. |
| Saved | Show confirmation and the saved revision. |
| Failed | Explain the operation failed and retain the user's current input. |
| Published | Show the stable public link and the selected revision. |
| Narrow screen | Collapse navigation and keep forms usable at phone widths. |
