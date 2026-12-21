# Proposed API contract

This is a design contract for a future service. No endpoints are currently deployed. The path prefix is `/api/v1`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /profiles | List published profiles with optional skill and category filters |
| GET | /profiles/{slug} | Read the current published profile |
| GET | /workspace/draft | Read the current student's saved draft |
| PUT | /workspace/draft | Save a new revision of the draft |
| POST | /workspace/publications | Publish a selected saved revision |
| GET | /workspace/export | Download the current workspace as a portable document |

Workspace identity and account lifecycle are dependencies for a later implementation decision. The table does not define account or access mechanisms.

## Directory

Example query

    GET /api/v1/profiles?skill=Python&limit=20&cursor=next

The response contains an `items` list and an optional `nextCursor`. Each item includes a slug, name, headline and selected skills. An empty list represents no matches. Cursor encoding is an implementation detail.

## Draft save

A save includes the current revision number and the editable profile content. The response returns the newly saved revision and save time. If another save has changed the revision, the service returns a conflict response. The interface retains the unsaved draft and offers a way to compare it with the latest revision.

## Publication

A publication request identifies a saved revision. The response returns the stable profile slug and publication time. The public profile and resume use the selected revision until another version is published.

## Response conventions

| Status | Meaning | Interface behavior |
| --- | --- | --- |
| 200 | Read or update succeeded | Display returned data |
| 201 | Revision or publication created | Show confirmation |
| 400 | Input is incomplete or inconsistent | Show field-level feedback |
| 404 | Requested record is unavailable | Show an empty or not-found view |
| 409 | Revision conflict | Preserve the draft and offer comparison |
| 500 | Operation failed | Preserve input and offer retry |

The final payload schema, pagination limits and error identifiers should be agreed before implementation.
