# StudentHub

A responsive student identity workspace and project showcase. The initial profile is based on the supplied brief.

## Run locally

From this directory, run:

    python -m http.server 8000

Open http://localhost:8000. Any static HTTP server can serve the application. There is no package installation or build step.

## Included

- Overview, About, Skills, Projects, Journey, Education, Certifications, Achievements, Experiments, Engineering Lab, AI Interests, Resume and Contact views.
- Project filtering and detail dialogs.
- Profile and record editing, browser-local persistence, JSON backup and restore.
- Printable resume and a downloadable published profile data file.
- Responsive navigation, keyboard-operable dialogs and reduced-motion support.

## Data and publication

The default public profile lives in data.js. Edits made in the interface are stored in the current browser under the site's origin. They do not change the deployed site or synchronize across devices. Clearing browser data can remove edits. Export JSON to retain a backup.

To publish changes, open Edit profile, make and save changes, then reopen Edit profile and select Export published data.js. Replace the project's data.js with that downloaded file and publish the updated site. Review all content before publishing because the file becomes public. Other visitors see the published default until they make local edits on their own browser.

## Free static deployment

GitHub Pages supports public repositories on GitHub Free. It is suitable for a non-commercial project showcase. See the official documentation for service limits and usage restrictions.

1. Create a public GitHub repository for the showcase.
2. Add the contents of this folder to the repository root, including index.html, styles.css, app.js and data.js.
3. In repository Settings, open Pages and select Deploy from a branch.
4. Select the main branch and root folder, then save.
5. Open the published URL shown by GitHub Pages after deployment.

Relative asset paths support project URLs. No custom domain is required. This package has not been deployed to an external account.

Official reference: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Scope

This release is a single-profile showcase. It has no server database, shared accounts, recruiter search, cross-device synchronization or AI service. Engineering Lab currently directs users to the Experiments record. AI Interests displays matching profile interests. A shared platform requires a separate backend and further product work.

Skill levels are illustrative starting values and should be confirmed by the profile owner. Project status labels reflect the brief where available. ClinicFlow status remains unconfirmed. No credentials, awards, contact addresses or project results were supplied, so those records start empty.

## Verification

Run the functional rendering checks with Node.js:

    node tests.cjs

For a manual check, open each navigation view, filter projects, open a project dialog, edit a profile field, reload the page and confirm the change persists. Export and import a JSON backup, then check the resume print preview and narrow-screen menu.

See [Engineering notes](ENGINEERING.md) for requirements and architecture.
