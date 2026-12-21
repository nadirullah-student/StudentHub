# Requirements and scope

## Problem

Students maintain academic records, project descriptions and professional links across different places. StudentHub provides a structured profile that a student can maintain and present to visitors.

## Stakeholders

| Stakeholder | Need | Phase 2 treatment |
| --- | --- | --- |
| Student | Organize and present academic and technical work | Primary profile editor and publisher |
| Visitor or collaborator | Understand a student's demonstrated work | Browse published profiles and projects |
| Recruiter | Discover relevant student work | Basic browsing only, matching deferred |
| Instructor | Understand academic accomplishments | Read published information, institutional workflows deferred |

## Functional requirements

| ID | Proposed behavior | Acceptance example |
| --- | --- | --- |
| F01 | Create and edit a student profile | Saved identity and education appear when the editor is reopened. |
| F02 | Maintain skills and projects | A student can add, update and remove a record and see the updated list. |
| F03 | Maintain credentials, achievements, experiments and links | Optional details appear only when supplied. |
| F04 | Publish a profile | The public view shows the selected saved version at a stable profile URL. |
| F05 | Browse published profiles | A visitor can open a profile from the directory and return to the directory. |
| F06 | Filter the directory | A category or skill filter returns matching published profiles. |
| F07 | Present a printable resume | The resume uses the published profile and omits empty sections. |
| F08 | Export and restore a workspace | A student can download a portable copy and review it before replacement. |

## Quality requirements

| ID | Goal | Verification |
| --- | --- | --- |
| Q01 | Responsive layout | Check narrow, tablet and desktop layouts for readable content and usable navigation. |
| Q02 | Keyboard usability | Complete browsing and editing flows using a keyboard. |
| Q03 | Data consistency | A completed save survives a new session and a failed save preserves the draft. |
| Q04 | Maintainability | Exercise domain operations independently of the UI and document API changes. |
| Q05 | Deployment cost | Evaluate a free or low-cost hosting option before selecting providers. |

## Boundaries

The current site remains available as a static showcase. The proposed shared service will require a running backend and persistent storage. Account lifecycle details, moderation and publication policy need product decisions. Automated matching, institutional integrations, payments and AI generation are excluded.
