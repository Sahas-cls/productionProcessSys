Concord Group — Operation Bulletin & Line Layout
Project mission
This is an existing internal Industrial Engineering (IE) system for transferring manufacturing knowledge across Concord Group factories. It contains styles, operation details, operation bulletins, line layouts, supporting images/videos, innovations and master data. The objective is to improve UI/UX, not rebuild the system.
Required reading
Before changing UI code, read:

- docs/UI_DESIGN_GUIDELINES.md — authoritative visual and interaction standards.
- docs/UI_REDESIGN_PLAN.md — approved sequencing, module requirements and acceptance gates.
- docs/UI_REDESIGN_PROGRESS.md — current phase and evidence of completed work.
  Follow existing repository instructions as well. If instructions conflict, explain the conflict and ask for clarification.
  Non-negotiable scope
- Preserve existing business logic, calculations (including SMV), workflows, validations, records, data relationships, and operation ordering.
- Do not change database schema, migrations, API contracts, authentication, authorization, storage paths, or file permissions for this redesign.
- Keep all existing features, roles, routes/deep links, keyboard shortcuts, imports/exports, uploads/downloads, and media functionality working.
- Keep the existing technology stack and prefer existing UI libraries. Do not add dependencies or replace architecture without approval.
- Do not hardcode factory lists, counts, style records, statuses, or any operational data. Render existing authorized data. The group has five core factories, but the current factory master contains additional records; preserve all of them.
- Do not create fake statistics, media, disabled-looking active controls, or nonfunctional UI. Clearly distinguish missing data from zero.
- Do not broaden cross-factory permissions; visibility must follow current server-side rules.
- New features requiring backend changes, new persisted fields, new reporting metrics, or changed workflows are proposals only. Ask before implementing.
- Do not commit, push, deploy, change production data, or overwrite unrelated user work without authorization. Use a safe development/test environment.
  Working method

1. Inspect the existing project structure, framework, shared styles, routes, UI components, API usage, permissions and tests. Check current Git status without discarding changes.
2. Identify the requested phase, baseline functionality, affected files, reusable components and risks. For the first phase, report findings and a proposed implementation plan before editing.
3. Implement only the requested phase/page. Establish shared tokens and components first; avoid sweeping edits to unrelated pages.
4. Reuse verified data and handlers. Prefer small, reversible changes. Keep UI state separate from business logic.
5. Run existing build, lint, type checks and relevant tests as supported. Verify before/after behavior, including authorized and unauthorized access, empty/error/loading states, and desktop/tablet layouts. Do not claim a check passed if it was not run.
6. Provide a concise summary of changes, files touched, tests and remaining issues. Update docs/UI_REDESIGN_PROGRESS.md accurately and wait for user approval before proceeding to another phase.
   First invocation
   If the user says to start the redesign, perform Phase 0 (audit) in the plan. Do not begin bulk page changes until the audit and foundation scope are approved.
