# Interface design

## Information architecture

The existing overview, academic record, exploration and professional sections remain the starting point. The proposed shared release adds a directory and a workspace publication flow.

| View | Primary content | Main action |
| --- | --- | --- |
| Directory | Filter controls and published profile summaries | Open a profile |
| Public profile | Identity, education, skills and selected projects | View resume |
| Workspace | Editable profile sections and save status | Save draft |
| Publication preview | Saved revision and public presentation | Publish selected revision |
| Resume | Published identity, education, projects and credentials | Print or save PDF |

## Layout sketches

Desktop workspace

    +----------------+--------------------------------------+
    | Navigation     | Workspace             Save status    |
    | Identity       +--------------------------------------+
    | Education      | Section title         Edit           |
    | Skills         | Section content                      |
    | Projects       |                                      |
    | Preview        | Preview publication                  |
    +----------------+--------------------------------------+

Mobile workspace

    +--------------------------------+
    | Menu     StudentHub       Save |
    +--------------------------------+
    | Section title                  |
    | Section content                |
    | Edit section                   |
    +--------------------------------+

## Interaction rules

- Keep the active section visible in navigation.
- Use labeled fields and a clear focus order. Provide a skip link and a keyboard-operable menu.
- Keep draft changes when a save fails. Show the last saved revision separately from the current edit state.
- Show an explicit preview before publication. Display the published URL after success.
- Show a useful empty state for missing records and directory filters with no results.
- Keep print output free of navigation and editing controls.

The sketches describe intended layout and hierarchy. Visual implementation and usability testing belong to the next development phase.
