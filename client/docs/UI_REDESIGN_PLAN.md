# UI Redesign Implementation Plan
**Project:** Concord Group — Operation Bulletin & Line Layout  
**Goal:** A modern, interactive knowledge-transfer system for IE teams  
**Method:** Common design system + pilot page + incremental approved phases

## Scope and prerequisites
This is a retrofit of an existing operational application, not a new product. Follow `CLAUDE.md` and `UI_DESIGN_GUIDELINES.md`. All recommendations below are subject to verification against the actual codebase and current permissions. Features requiring schema/API changes or unavailable data must be listed for separate approval, not silently implemented. Screenshots were supplied for Factory, Season, Style, Bulletin list/detail and Jig Operations; other modules must be inspected before detailed implementation.

## Phase 0 — Codebase and UI audit
Before editing:
- Identify stack, component library, theme files, routes/layouts, API/data layer, tests and current Git status.
- Map all sidebar modules, forms, actions, permission rules, data relationships, uploads/downloads and exports.
- Record the visual baseline and relevant existing tests. Capture screenshots using safe development data if possible.
- Identify existing shared components and duplicated styles, current media handling, list size/pagination and current limitations.
- Deliver the audit, proposed component/token changes, affected files, regression risks and implementation order. Request approval before modifying shared foundations.

## Phase 1 — Shared foundation and application shell
- Implement central design tokens integrating with existing styling stack; create/refactor common Button, IconButton, Input, Select, Badge, Card, DataTable, toolbar, page header, pagination, dialog/drawer, feedback and media preview components where useful.
- Restyle sidebar, active states, breadcrumb/header and content canvas; retain existing access, routes and actions.
- Test shared changes on the current screens without redesigning every layout.
- Gate: visual review and basic navigation/authentication/authorization smoke tests.

## Phase 2 — Factory (pilot)
Existing page has factory code/name, search, add factory, edit/delete and a plus action (verify its exact meaning).
- Improve table readability; introduce optional card view if feasible with existing data and handlers.
- Factory card: code, name, meaningful icon, authorized department access and contextual edit/delete. Group departments with expandable or detail view according to existing behavior.
- Search by factory code/name; preserve all master records, including historical/additional ones.
- Do not invent department/style counts or hardcode five factory records. Show available counts only when reliable.
- Use clear labels for the existing plus action, safe add/edit drawers where appropriate, and confirmations.
- Gate: existing CRUD, search, department actions and permissions work; review and approve pilot style before rolling out.

## Phase 3 — Customer
- Inspect existing master page and handlers.
- Use compact customer directory/table or cards when images/metadata justify them; provide search, clear identity and existing CRUD.
- Show related seasons/styles only if already available and authorized. Do not fetch unrelated data or invent logos.

## Phase 4 — Season
- Group by customer with clear header, season count and accessible group actions.
- Use season names, icons and meaningful color tokens. Keep unfamiliar seasons neutral.
- Allow existing add/edit/delete and search paths without crowding every chip with tiny icons; offer accessible menu/tooltip.
- Preserve customer–season relationships and validation. Do not merge or rename actual seasons.

## Phase 5 — Style
- Transform the existing list into a visual garment catalogue with optional compact administrative table.
- Each style displays actual drawing, style number/name, factory, customer, season and description where available.
- Search style code/name/description; filter factory/customer/season and category only when supported by actual data.
- Use a zoomable drawing preview and intentional missing-image fallback. Preserve existing links, upload/files, add/edit/delete and Download.
- Link to existing related bulletin/layout pages only where confirmed; preserve stable style identifiers and relationships.
- Keep search/filter behavior correct under pagination.

## Phase 6 — Machine
- Inspect current machine master; provide structured list/catalogue with meaningful machine identifiers, available images and existing data/actions.
- Improve search, optional filters and form organization; preserve machine-type relationships and codes.

## Phase 7 — Needle & Threads
- Inspect existing sections and links. Use consistent tables/tabs for actual entity types, clear identifiers, search and existing edit flows.
- Maintain all existing validation and relationships to machines/operations.

## Phase 8 — Operation Details
- Inspect all submenu pages and editing workflows.
- Group existing operations logically, support clear search and selection, preserve main/sub/helper relationships and existing sequence/SMV behavior.
- Use compact tables or master–detail layouts suited to actual workflow; keep all existing edit/import/export capabilities.

## Phase 9 — Operation Bulletin library
- Replace visually repetitive cards with useful style cards: actual drawing if available, style code/name, relevant factory/customer, main- and sub-operation counts and created date.
- Provide clear Explore Bulletin action, accessible search, refresh and real pagination. Add filters and sorting using supported current data.
- Remove unexplained progress bars unless they represent verified measurements.
- Media availability and total SMV may be shown if derivable accurately from current authorized data, using the existing SMV semantics.
- Preserve all style-to-bulletin links and route behavior.

## Phase 10 — Operation Bulletin detail
- Provide master–detail workspace: searchable main operation group navigation and selected group's sub-operation details.
- Preserve full original operation names, IDs, sequence, group counts, helper operations, SMV values/precision, machine types and media counts.
- Keep compact table view for IE users; optionally offer visual learning view and media preview using existing authorized content.
- Clearly distinguish usable video/image buttons from zero-media state. Provide explicit upload action if authorized; use current restrictions.
- Support expand/collapse, operation search across the style, clear search results and back navigation without losing context.
- Maintain existing drag/reorder if present; no recalculation, changed workflow, or new persistence behavior.
- Test media viewing, upload, empty media, large groups and direct navigation.

## Phase 11 — Line Layout
Current detailed UI is not yet provided. Inspect it before proposing concrete changes.
- Prioritize a visual engineering workspace suited to existing layout format (image, document, table or interactive plan).
- Make existing style/factory context, workstations, machine identifiers and available operation references clear.
- Add zoom/pan/fullscreen only if compatible with existing data/viewer; do not invent a physical layout editor or new algorithms.
- Preserve layout order, assignments, SMV/targets and any existing exports/imports.

## Phase 12 — Innovations / Attachments
- Use a multimedia knowledge gallery with consistent previews, type filtering, real file metadata, search and existing folder/category navigation.
- Preserve current media permissions, upload/download/delete functionality and file identifiers.
- Use accessible full-view experience and robust placeholders for unavailable thumbnails. Do not introduce new storage or transcoding without approval.

## Phase 13 — Innovations / Jig Operations
- Apply knowledge-gallery components to actual jig categories/collections and files.
- Improve All/Videos/Images controls, sort, file cards, thumbnails, playback, upload progress/error states and contextual actions.
- Preserve uploaded originals and current directory hierarchy. Do not rename files or infer technical content from thumbnails.
- New titles/descriptions, contributing-factory metadata and efficiency evidence are future enhancements if not already supported.

## Phase 14 — Reports
- Inspect existing report types and filters. Standardize report filter toolbar, tables and output actions.
- Preserve report query semantics, date ranges, totals, exports and print behavior. Do not fabricate charts or adjust calculations.

## Phase 15 — Manage Users
- Inspect existing roles, user management flows and factory access.
- Improve list, filters, status indicators and forms using real account state.
- Do not change authorization rules, user roles, identity provider behavior or account data.

## Phase 16 — Dashboard
- Build a task-oriented Bento Grid using verified, authorized existing data.
- Show relevant quick navigation and real counts for bulletins, layouts, styles, innovations and factories where obtainable without new backend work.
- Use recent content from existing timestamps if reliable. No simulated factory contributions, most-viewed rankings, invented metrics or fake activity.
- Metrics that require view tracking/new data aggregation are future proposals.

## Phase 17 — Login
- Inspect existing login screen. Modern corporate styling, clear labels, error messages, responsive layout and branding.
- Leave authentication flow, security checks, redirect behavior and account recovery unchanged.

## Phase 18 — Final QA
- Review every route and shared component together for design consistency.
- Verify desktop/laptop/tablet sizes, keyboard operation, contrast, file previews, full-screen media, large datasets, long text, empty/loading/error states.
- Compare baseline vs. post-redesign workflows and data outputs. Run existing relevant tests/build/lint/type checks; report failures and untested items.
- Confirm no unauthorized schema/API/auth/permission/business-logic change.
- Deliver summary, screenshots where possible, changed file inventory and remaining backlog. Request approval before deployment.

## Phase gate
For every implementation phase: plan → implement scoped changes → run checks → visual review → progress log → explicit user approval. Do not automatically advance.

## Out-of-scope backlog (requires separate approval)
Cross-factory access changes, new database fields, new analytics/view tracking, recommendations, AI features, approval workflow changes, new line-layout/optimization algorithms, server-side thumbnail generation/transcoding or new storage infrastructure.
