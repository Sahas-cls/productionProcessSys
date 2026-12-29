# UI Redesign Progress
**Project:** Concord Group — Operation Bulletin & Line Layout  
**Current stage:** Phase 0 — Awaiting codebase audit  
**Last updated:** 2026-12-29 (initial setup)

This is an initial tracker, not evidence that development has started. Update after each approved phase. Never mark work completed without verification or approval.

## Status meanings
- Not started: no implementation.
- In progress: currently being audited or implemented.
- Review: implementation ready for user review, checks recorded.
- Approved: user approved the completed phase and acceptance results.
- Blocked: unresolved issue; document it.

## Phase tracker
| Phase | Module | Status | Verification / notes |
|---|---|---|---|
| 0 | Existing codebase/UI audit | Not started | Inspect repository first |
| 1 | Shared components and application shell | Not started | After audit approval |
| 2 | Factory (pilot) | Not started | Approve pilot before further pages |
| 3 | Customer | Not started | Inspect existing workflow |
| 4 | Season | Not started | Preserve customer grouping |
| 5 | Style | Not started | Existing drawings and export |
| 6 | Machine | Not started | Inspect data/behavior |
| 7 | Needle & Threads | Not started | Inspect data/behavior |
| 8 | Operation Details | Not started | Preserve operation rules |
| 9 | Operation Bulletin library | Not started | Keep counts and pagination |
| 10 | Operation Bulletin detail | Not started | Preserve SMV, ordering, media |
| 11 | Line Layout | Not started | Inspect existing screen |
| 12 | Innovations — Attachments | Not started | Preserve files and permissions |
| 13 | Innovations — Jig Operations | Not started | Media gallery |
| 14 | Reports | Not started | Verify report outputs |
| 15 | Manage Users | Not started | Verify existing roles |
| 16 | Dashboard | Not started | Real data only |
| 17 | Login | Not started | Preserve auth flow |
| 18 | Final QA | Not started | Regression + visual review |

## Baseline information
- Purpose: knowledge transfer between Concord Group factories.
- Design direction: Modern Enterprise + Vibrant Knowledge Hub.
- Screenshot review: Factory, Season, Style, Operation Bulletin list/detail, Jig Operations.
- Observed issues: muted surfaces/actions, weak hierarchy, awkward grouping, excessive whitespace and underused garment/media context.
- Stack, routes, test commands, access rules and current implementation details: to be verified during Phase 0.
- Group has five core factories; screenshots display additional master records. Preserve dynamic records; no hardcoded count.

## Phase 0 audit — fill after inspecting actual project
- Repository/branch:
- Existing working changes:
- Framework/style stack:
- Shared components and theme files:
- Route/page inventory:
- Existing data sources/permissions:
- Build/lint/test commands:
- Baseline results:
- Screenshot references:
- Proposed changes and risks:
- User approval:

## Change log template (duplicate for each phase)
### Phase [number] — [module]
- Date:
- Status:
- Goal/scope:
- Files changed:
- Existing functionality preserved:
- New or changed UI behavior:
- Design decisions/approved deviations:
- Checks run (command, result, evidence):
- Visual inspection (viewport and screenshot reference):
- Limitations, failed checks or unverified items:
- Outstanding risks or proposed backend work:
- User review/approval:
- Next requested phase:

## Open questions and backlog
| ID | Question / proposal | Status |
|---|---|---|
| Q1 | Confirm actual framework, UI library and reusable component structure | Open |
| Q2 | Confirm existing factory department action and all current factory records | Open |
| Q3 | Review detailed Line Layout, Reports, Dashboard, Login and other unseen screens | Open |
| Q4 | Confirm which dashboard/media availability measures exist in current data | Open |

## Initial decision log
- Use existing system and preserve business behavior.
- Establish shared design rules first; use Factory as a pilot.
- Work incrementally and require review between phases.
- Keep new backend-dependent enhancements separate from UI redesign.
