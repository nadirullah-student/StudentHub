# Phase 2 — System design

## Decision summary

StudentHub currently publishes one profile through a static site. Edits live in the browser. Phase 2 defines a proposed multi-profile platform for a later implementation phase. The deployed application remains unchanged by this design package.

The proposed first shared release lets a student maintain a profile, publish a selected version and share its public URL. Visitors can browse published profiles and their projects. Recruiter matching, institution integrations and AI recommendations remain outside this release.

## Design package

- [Requirements and scope](requirements.md)
- [Architecture and decision records](architecture.md)
- [Entity relationships and data dictionary](data-model.md)
- [Use cases and user flows](user-flows.md)
- [Interface design](interface-design.md)
- [Proposed API contract](api.md)
- [Implementation and verification plan](verification.md)

## Review status

The diagrams and contracts describe a proposed design. They are not deployed services. Review the unresolved decisions in the verification plan before starting implementation. A separate application-security and privacy assessment is needed before a shared release.

## Reading the diagrams

The Markdown files contain Mermaid diagrams. GitHub renders them in the repository view. All diagrams refer to the proposed shared release unless labeled as current behavior.
