# UI Redesign Progress
**Project:** Concord Group — Operation Bulletin & Line Layout  
**Current stage:** Phases 7 to 17 built together at the user's request, waiting for review  
**Last updated:** 2026-12-29 (Phases 7 to 17)

Update after each phase. Never mark work completed without verification or approval.

## Status meanings
- Not started: no implementation.
- In progress: currently being audited or implemented.
- Review: implementation ready for user review, checks recorded.
- Approved: user approved the completed phase and acceptance results.
- Blocked: unresolved issue; document it.

## Phase tracker
| Phase | Module | Status | Verification / notes |
|---|---|---|---|
| 0 | Existing codebase/UI audit | Approved | Audit recorded below |
| 1 | Shared components and application shell | Approved | Approved by the user after reviewing the screenshots. Untested items stay listed below |
| 2 | Factory (pilot) | Approved | Visually approved by the user. Reference for the other master data pages |
| 3 | Customer | Approved | Visually approved by the user. Untested items stay listed below |
| 4 | Season | Approved | Visually approved by the user. Release with the customer and season deletion protection |
| 5 | Style | Approved | Visually approved by the user. Release with the style deletion protection (Set 5) |
| 6 | Machine | Review | The user asked to continue with the other pages; the design itself is not approved yet. Machine deletion has no server protection (D14) |
| 7 | Needle & Threads | Review | Ready for review |
| 8 | Operation Details | Review | Ready for review |
| 9 | Operation Bulletin library | Review | Ready for review |
| 10 | Operation Bulletin detail | Review | Ready for review. Saving a new order still fails on the server (D1) |
| 11 | Line Layout | Review | Ready for review |
| 12 | Innovations — Attachments | Review | Already in the new style. Only shared parts changed |
| 13 | Innovations — Jig Operations | Review | Already in the new style. Only shared parts changed |
| 14 | Reports | Review | Ready for review |
| 15 | Manage Users | Review | Ready for review |
| 16 | Dashboard | Review | Ready for review |
| 17 | Login | Review | Ready for review. Includes Register, Notifications and Special Videos |
| 18 | Final QA | In progress | Checks below are done. Real-data check of pages that need a login, and approval, are open |

## Baseline information
- Purpose: knowledge transfer between Concord Group factories.
- Design direction: Modern Enterprise + Vibrant Knowledge Hub.
- Screenshot review: Factory, Season, Style, Operation Bulletin list/detail, Jig Operations.
- Observed issues: muted surfaces/actions, weak hierarchy, awkward grouping, excessive whitespace and underused garment/media context.
- Stack, routes, commands, access rules and current behavior: verified in the Phase 0 audit below.
- Group has five core factories; screenshots display additional master records. Preserve dynamic records; no hardcoded count.

## Phase 0 audit
**Date:** 2026-12-29. **Result:** ready for user review. No application source code was changed.

### Repository
- Branch `ui-redesign`, created from `ui-modernization` (`a48cd5c`). Audited code is unchanged in `3bcfa68`, which only added the design documents.
- Working tree was clean before this document was updated.

### Framework and style stack
- React 19, Vite 7, React Router 7, Tailwind 3, plain JavaScript (no TypeScript, so no type checks).
- Express, Sequelize and MySQL server, with media served through `/api/b2-files`.
- Dialogs: SweetAlert2 (through `utils/dialogs`). Animation: framer-motion. Forms: Formik and Yup. Charts: Recharts. Drag and drop: dnd-kit. Icons: react-icons, using about 17 different icon sets.

### Shared components and theme files
- `tailwind.config.js`: remaps Tailwind's `blue`, `gray`, `green` and `red`. Pages use these names about 2,300 times, so changing them restyles every page at once.
- `src/index.css`: shared classes (`btn`, `form-input`, `card`, `table-head`, `badge`, `icon-btn`, `tabs`, `menu`), sidebar and login shapes, SweetAlert2 colours.
- Shell: `AppLayout`, `Sidebar`, `Header`, `PageHeader`, `GeoShapes`, `data/sidebarData.js`, `data/routeMeta.js`.
- `components/ui`: `Modal`, `SearchInput`, `States`, `ActionMenu`, `FilePreview`, `FileThumbnail`. Good quality, but used mainly by Innovations and Bulletin detail.
- Missing: Button, Field, Drawer, Pagination and DataTable components. Pages repeat this markup by hand.
- Fixed colours outside the theme: mainly `Dashboard`, `HelperWorkstations`, `ViewLayout`, `AddMachine`, the galleries, and SweetAlert2 button colours.

### Route and page inventory
| Phase | Routes | Main files | Actions to preserve |
|---|---|---|---|
| 2 Factory | `/factory` | `admin/AddFactory`, `ManageDepartments` | Search, add, edit, delete, departments (add, rename, delete) |
| 3 Customer | `/customer` | `admin/AddCustomer` | Search, add, edit, delete, customer type |
| 4 Season | `/season` | `admin/AddSeason` | Search, add, edit, delete, grouping by customer |
| 5 Style | `/style`, `/style/tech-packs`, `/style/documents` | `admin/AddStyle`, `TechPackGallery`, `DocumentGallery` | Search, add, edit, delete, front/back images, Excel download |
| 6 Machine | `/machine`, `/view-machine` | `admin/AddMachine`, `UploadMachine`, `PrintableQRCode`, `ViewMachinePage` | Search, add, edit, delete, Excel upload/download, QR printing |
| 7 Needle & Threads | `/needleThreats` | `AddNeedle`, `AddThread` | Tabs, search, add, edit, delete |
| 8 Operation Details | `/operation-bulletin/*`, `/operations/*`, `/technical-data`, `/sub-operation/*`, `/helper/*` | `AddOpExcel`, `OperationBulleting`, `ViewOperationBulleting`, `ViewOperation`, `EditSubOperationPage`, `AddTechnicalData`, galleries | Excel import, manual entry, edit, delete, technical data, media, restored scroll position |
| 9 Bulletin library | `/bulletin/list-view` | `ViewLayout` | Search (including `layout <id>`), Ctrl+B, paging, refresh, last-opened marker |
| 10 Bulletin detail | `/bulletin/:styleId`, `/workstation/*`, `/helper-workstation/*` | `ViewWorkstations`, `BulletinOperations`, `HelperWorkstations`, `EditWorkstation` | Search, drag to reorder, media, upload, helper operations |
| 11 Line Layout | `/Layout`, `/layout/:styleId`, `/layout/create-new-layout` | `Layouts`, `LayoutAttachmentPage`, `AddLineLayout` | Search, Ctrl+B, paging, tech pack and folder upload, layout creation |
| 12, 13 Innovations | `/innovations/*` | `FolderBrowser`, `MediaBrowser`, `UploadDialog` | Folders, upload, preview, download, delete, filter, sort |
| 14 Reports | `/reports` | `ReportsPage`, `Report` | Report preview, PDF, technical sheet (Excel) |
| 15 Manage Users | `/manage-users` | `ManageUsers` | Search, paging, reset password, block, change role, delete |
| 16 Dashboard | `/dashboard` | `Dashboard` | Counts, style filter, charts |
| 17 Login | `/`, `/user/registration` | `Login`, `Register` | Login, registration |

- Not in the plan, needs a phase: `/user/notifications`, `/special/uploaded-videos`, `/special-videos/upload-new-video`, `/open-camera`, `/test`.
- Apparently unused files (left alone): `AttachmentPopup`, `AttachmentPopupMedia`, `EditLayout`, `GetFolderName`, `GetJigFolderName`, `StyleVOperations`, `AdminPanel2`, `ProtectedRoutes`, `EditOperationPage`, `TestVideo`, `useJigFolders`, `useNeedleType`, `useOperations`, `notificationTypes`.

### Data sources and permissions
- Pages call the API directly with axios or through `src/hooks`. Lists are loaded in full, and paging and search run in the browser, so search covers every record.
- Roles: SuperAdmin, Admin and User. Pages hide admin actions individually; there is no shared route guard and the sidebar shows every item to every role.
- Factories, customers, seasons, styles, machines and layouts check for Admin or SuperAdmin on the server for add, edit and delete. Several other areas rely on the page hiding the button. See B4.
- The style list returns images, factory, customer and season, so the Style catalogue needs no server work. The bulletin list returns counts but **no images or factory/customer names**.

### Build, lint and test commands
- `npm run build`, `npm run lint`. There are no automated tests in the client or server.

### Baseline results
- Build: passed. Main script 2,446 kB (716 kB compressed), above Vite's size warning.
- Lint: **failed before any redesign work**, 281 errors and 55 warnings. 269 are unused variables. Compare later phases with this number.
- Screens: 39 views opened with made-up sample data and no script errors: 23 at 1440 px, 8 at 768 px and 8 as a normal User. Saving, uploading, exports, media playback and real data were not tested.
- No sideways page overflow in those views.

### Screenshot references
- Temporary, outside Git: `C:\Users\sahas\AppData\Local\Temp\claude\s\901205867977\scratchpad\audit\before`. Sample data only.

### Design findings
- Lavender gradients and sidebar shapes compete with the content.
- Bulletin library: a grey bar on each card looks like progress, but it only marks the last-opened style. The open button is a small unlabelled icon.
- Two primary buttons sit side by side on Machine; Refresh is styled as the main action on the bulletin library.
- Factory's "+" means Manage Departments. Seasons repeat edit and delete icons on every chip.
- Tables on Style, Factory, Customer, Season and Machine scroll inside the page. At 768 px, Style and Machine need sideways scrolling, some user actions are cut off, and bulletin operation names wrap to one or two words per line.
- Unnamed icon buttons: Customer (10), Style (36) and bulletin library (8) in the sample views. 162 labels exist, but only 79 `htmlFor` links.
- Search differs between pages: Ctrl+B on some, Ctrl+K on others. Both must keep working.
- Loading, empty and error states differ on almost every page.

### Contrast check of the proposed colours
| Pair | Ratio | Recommendation |
|---|---|---|
| White on Primary | 6.29 | Pass |
| Text, secondary text on Background | 16.30, 6.92 | Pass |
| Muted text on Background | 4.34 | Below 4.5. Use secondary text on the canvas; muted only on white |
| Input border on white | 1.48 | Below 3. Use a darker input border; keep `#CBD5E1` for cards |
| White on Teal | 3.68 | Do not use for normal text |
| Primary on Sidebar | 2.34 | Add a white marker to the active item |
| Focus blue on Sidebar | 2.84 | Use a white focus ring in the sidebar |

### Recommended strategy
1. Phase 1: change theme values and shared classes, keeping their names so untouched pages still work. Then restyle the shell.
2. Add shared components beside the current ones and use them page by page. No bulk edits.
3. Move each page's markup only. Keep handlers, API calls, validation and calculations in place.
4. Keep one icon set (Lucide, already installed) as each page is redesigned.
5. Compare build, lint count and screenshots with this baseline after every phase.

**Phase 1 files:** `tailwind.config.js`, `src/index.css`, `AppLayout`, `Sidebar`, `Header`, `PageHeader`, `components/ui/*`. `GeoShapes` stays until Phase 17 because Login uses it.

### Risks
| Risk | Level | Protection |
|---|---|---|
| Theme changes affect every page at once | High | Keep names; compare all baseline screens |
| Bulletin and layout files mix data, dragging and markup in 1,000+ lines | High | Leave to Phases 8, 10 and 11; small changes |
| No automated tests | High | Written checklist per page, both roles |
| Local client uses the live API (B1) | High | Fix before any hands-on testing |
| Shared classes also style table text and sticky headers | Medium | Check sticky offsets if header height changes |
| Reports, PDF and QR printing depend on screen markup | Medium | Compare output before and after |

### Existing problems found
See B1 to B8 in the backlog for their current status.

### User approval
- Approved, with instructions for Phase 1.

## Phase 1 — Shared design system and application shell
- **Date:** 2026-12-29
- **Status:** Approved by the user on 2026-12-29. Nothing is committed.
- **Scope:** colours, shared controls, sidebar, header, and the problems reported in Phase 0. Page layouts were not redesigned.

### Design decisions
- User approved: colour changes for readability, existing fonts, existing sidebar order. Final values are in `UI_DESIGN_GUIDELINES.md`.
- Lavender gradients, sidebar shapes, blur and heavy shadows are gone. The login line drawing stays until Phase 17.
- Header height stays at 72 px because sticky page sections depend on it.

### Files changed
- **Theme:** `tailwind.config.js`, `src/index.css`.
- **Shell and shared components:** `Sidebar`, `Header`, `PageHeader`, `ui/Modal`, `ui/ActionMenu`, `ui/FileThumbnail`, new `ui/Tooltip`. `GeoShapes` was deleted because nothing uses it now.
- **Pagination uses one style:** `Layouts`, `ViewLayout`, `ViewOperationBulleting`, `AddLineLayout`, `ManageUsers`.
- **Old colour values replaced only:** `AddThread`, `CameraOrBrowse`, `Dashboard`, `HelperWorkstations`, `ImageCaptureorBrows`, `ManageDepartments`, `OperationBulleting`, `ViewOperation`, `ViewWorkstations`, `WatchVideos`, `AddMachine`, `AddSeason`, the gallery and video pages, `ViewMachinePage`, `Login`.
- **Problem fixes, client:** `UploadMachine`, `AddOpExcel`, `AddSubOperation`, `ViewWorkstations`, `HelperWorkstations`, `ViewOperation`, `Report`, `ViewLayout`.
- **Problem fixes, server:** new `middlewares/RequireAdmin.js`; `UserController.js`; routes for departments, operation bulletin, workstations, sub-operation media, helper media, attachment folders, jig folders and machines.

### Behaviour changes to know about
- Nobody can register themselves as Admin or SuperAdmin. An existing administrator must change the role in Manage Users.
- Adding, editing or deleting departments, and deleting a main operation, now needs Admin or SuperAdmin on the server.
- Changes to workstations, media, folders and Excel imports now need a login on the server.
- Deploy the client and server together. Some client requests now send the login cookie that the server checks for.

### Checks
| Check | Result |
|---|---|
| `npx vite build` (to a temporary folder) | Passed |
| `npx eslint .` | 279 errors, 55 warnings. Baseline was 281 and 55; the two removed errors are the `UploadMachine` bug. No new errors |
| 39 Phase 0 views, plus 8 at 1024 px | All opened, no script errors, no sideways page overflow |
| Navigation, collapse, drawer, browser back, tooltips, focus ring | Passed |
| Dialogs, menus, Escape, focus kept inside dialogs, Ctrl+K, Ctrl+B | Passed |
| Pagination, tabs, search, form validation, cancelled delete, last-viewed marker, SMV display, reorder handles | Passed |
| Admin and User differences | Passed on Factory and Operation Details |
| Server access rules (80 routes that change data or accept POST, real route files with a stand-in database) | 75 need a login. The other 5 are login, logout, register, one read-only style lookup and `machine/test-upload` |
| Registration (stand-in database) | Admin, SuperAdmin and unknown categories refused; User accepted |

All page checks used made-up sample data with the outside network blocked, except for the web fonts. Some interaction checks failed in the combined run because of timing or starting position; each passed when repeated on its own.

### Check with real data
Done in Chrome on the development PC, logged in as an Admin. Nothing was saved, deleted or uploaded.
- All main pages loaded their records and pictures, including Operation Details, Bulletin detail and a report preview for one style.
- Factory add form, departments window, Escape and search worked, as did the sidebar and last-viewed marker.
- Seen, but older than Phase 1: the Operation Details search button is taller than its box, and list-key warnings appear in the console on Operation Details and Needle & Threads.

### Screenshots
`docs/screenshots/phase-1`: `desktop-1440.png`, `desktop-1440-knowledge.png`, `laptop-1024.png`, `tablet-768.png`, `login.png`, `dialogs.png`. Sample data only.

### Not tested
These remain open until each is checked and recorded.
- Saving, editing, deleting, uploads and Excel imports against a running server and database. (Factories and departments were covered in Phase 2.)
- The normal User and SuperAdmin views with real data, and tablet size with real data.
- PDF, Excel and QR output, printing, video playback and camera capture.
- Drag to reorder (handles are present; saving is known to be broken, see B2).
- 1280 and 1920 px widths (Factory was covered in Phase 2), browsers other than Chrome, real tablets and screen readers.
- The Reports media buttons for SuperAdmin, which need a real report.

## Phase 2 — Factory
- **Date:** 2026-12-29
- **Status:** Approved by the user on 2026-12-29. Nothing is committed.
- **Scope:** the Factory page, its department window, and the shared parts they need. Server changes are kept in separate sets.

### What changed
- One table card with search, the real record count, and code and name in separate columns. Each code has a factory icon; its colour follows the factory ID and has no other meaning.
- Row actions: a labelled Departments button, then Edit and Delete icons with tooltips. Only Admin and SuperAdmin see them, as before.
- Add, edit and departments open in a drawer on the right. Fields, validation rules and requests are the same as before.
- Delete dialogs name the record and the action ("Delete Factory", "Delete Department").
- New: loading rows, no-match and load-error states with a retry button, a question before unsaved typing is lost, and protection against saving twice.

### Files changed
- **Page:** `admin/AddFactory`, `ManageDepartments`; new `admin/FactoryDrawer` and `admin/FactoryIcon`.
- **Shared:** new `ui/Drawer`; `utils/dialogs` (optional record and button text, `confirmDiscard`); `useDialogBehaviour` (optional starting field); `index.css` (`btn-tint`, record box, message position beside a drawer); `tailwind.config.js` (slide-in); `routeMeta.js` (the page draws its own heading).

### Deleting a factory
A factory that still has departments, users or styles can no longer be deleted, and the page shows the reason. This comes from a separate server fix (D4 in `SECURITY_AND_DEFECTS.md`). Release that fix before or with this page, because the dialog text depends on it.

### Decisions (2026-12-29)
- Technical work provisionally approved, then the page was visually approved. Use it as the standard for the other master data pages.
- Factory deletion protection is a separate, high-priority server fix. The Phase 1 login and admin changes stay, for separate review. Other server defects need their own plan.
- Nothing is committed or pushed until it is reviewed and approved.

### Change sets
Patches are in `docs/change-sets`. Applied in this order to the last commit, they give exactly the current files. Screenshots are not included. Do not commit this folder.

| Patch | Contents | Depends on |
|---|---|---|
| `1-login-and-admin-checks` | Server login and role checks, and the client requests that send the cookie | Nothing |
| `2-factory-deletion-protection` | One server file | Nothing |
| `3-phase-1-shared-ui` | Shared design, layout and components | 1 |
| `4-phase-2-factory-page` | Factory page, departments, drawer, dialogs | 2 and 3 |
| `5-phase-3-customer-page` | Customer page, shared refinements, page alignment | 4 |
| `6-customer-and-season-deletion-protection` | Two server controllers and one shared helper | Nothing |
| `7-phase-4-season-page` | Season page, season colours, menu keyboard support, Customer delete text | 5 and 6 |
| `8-documents` | Guidelines, progress and defects | Nothing |

Other server defects have no patch yet.

### Checks
The real server routes, controllers and models ran against a separate, temporary database with the same table definitions and made-up records. The development database was only read, to copy its table definitions.

| Check | Result |
|---|---|
| `npx vite build` (to a temporary folder) | Passed |
| `npx eslint .` | 277 errors, 53 warnings. Phase 1 had 279 and 55. No file has more errors than before |
| Factory: create, edit, search, cancel delete, delete | Passed, confirmed in the database |
| Departments: add, rename, cancel delete, delete | Passed, confirmed in the database |
| Server refusals: short code, duplicate code, duplicate department, department with users, factory with linked records | Passed. The reason is shown |
| Three fast clicks on Save Factory | One factory created |
| Server failure while loading, saving and deleting | Passed. Message shown, nothing changed |
| Roles | User: list only, delete and department requests refused. Admin: all actions. SuperAdmin: actions shown |
| Requests without a login | Refused |
| 768, 1024, 1280, 1440 and 1920 px | No page overflow, clipped buttons or wrapped button text |
| Keyboard: Ctrl+K, Escape, starting field | Passed |
| Other pages that use the shared dialogs, menus and navigation (sample data) | 43 of 45 passed in the combined run. The other two (sidebar focus ring, tablet menu closing) passed when repeated on their own, the same as on the Phase 1 build |

### Check with real data
Done in Chrome on the development PC as an Admin at 1920 px. Nothing was saved or deleted.
- All 5 factories, search, the CAL departments, the add and edit forms, the delete dialog (cancelled) and tooltips worked, with no console errors.
- Found and fixed: the empty Add form showed "Factory code required" as soon as it opened. This only happened in development mode. An unchanged field now shows no error until Save. The Factory checks were repeated after the fix.

### User feedback (2026-12-29)
- The table stopped at 1280 px on large screens. The width limit is removed; it now fills the page from 768 to 2560 px, with 32 px at each side.
- The header showed "Operation Details > Factories" after leaving Operation Details, because two breadcrumb items shared a key. Fixed in `Header`.

### Screenshots
`docs/screenshots/phase-2`: `table.png`, `add-edit.png`, `departments.png`, `delete-and-states.png`, `tablet-768.png`. Test data only.

### Not tested
- Saving or deleting real factory records. They were only viewed.
- Creating or editing a factory as a normal User through a direct request. This is known to stop the server (S4). The page does not offer it.
- Browsers other than Chrome, real tablets and screen readers.

## Phase 3 — Customer
- **Date:** 2026-12-29
- **Status:** Approved by the user on 2026-12-29. Nothing is committed.
- **Scope:** the Customer page and the shared refinements requested with it. No server file was changed.

### What changed on the Customer page
- One table card like Factory: name with an initials circle, customer type, ID, date added and actions. ID and date were already sent by the server but not shown.
- The customer table has no logo field, so initials are used. The circle's colour follows the customer ID and has no other meaning.
- Search covers name, type and ID, with the real record count beside it.
- Add and edit open in a drawer with the same fields, validation rules and requests. Validation and server messages appear in the form.
- The delete dialog names the customer and its type, and says that its seasons, styles, operations and layouts are deleted too.
- Loading, empty, no-match and load-error states. Actions are still only shown to Admin and SuperAdmin.

### Shared refinements
- **Drawers:** larger titles, and section headings with dividers.
- **Messages:** top right, above overlays. While a drawer is open they appear beside it, so they don't cover its close button.
- **Edit and Delete icons:** clear hover background and keyboard focus. Delete icons are now red on every page.
- **Wide screens:** Operation Bulletin list, Operation Details and Helper Operation use the full width. Notifications and Edit Sub-Operation keep their readable width but line up with the left edge.

### Files changed
- **Page:** `admin/AddCustomer`; new `admin/CustomerDrawer`.
- **New shared parts:** `ui/FormDrawer`, `ui/FormField`, `ui/InitialsAvatar`, `ui/RowActions`, `hooks/useSingleSave`, `utils/accents`.
- **Changed shared parts:** `ui/Drawer`, `ui/States`, `utils/dialogs`, `index.css`, `routeMeta.js`, `useCustomer`, `useCustomerTypes`. `AddSeason` and `AddStyle` also use `useCustomer`; they were not edited.
- **Factory page, now using the shared parts:** `admin/AddFactory`, `admin/FactoryDrawer`, `admin/FactoryIcon`, `ManageDepartments`.
- **Alignment only:** `ViewLayout`, `ViewOperation`, `ViewHelperOperation`, `NotificationPage`, `EditSubOperationPage`.

### Deleting a customer
Tested on made-up records: deleting a customer also deleted its season, style, operations and layout. The server gave no warning, so the dialog was the only protection. If a style has sub-operation media, the database refuses and nothing is deleted. **Update in Phase 4:** the server now refuses to delete a customer that is in use (Set 3 in `SECURITY_AND_DEFECTS.md`, awaiting review), and the dialog text says so.

### Checks
Same method as Phase 2: real server code, separate temporary database, made-up records.

| Check | Result |
|---|---|
| `npx vite build` (to a temporary folder) | Passed |
| `npx eslint .` | 275 errors, 51 warnings. Phase 2 had 277 and 53. No file has more errors than before |
| Customer page: 50 checks, including add, edit, delete, search, repeated clicks, validation, server failures, roles and keyboard | Passed. Saved records confirmed in the database |
| Factory page on the shared parts: 60 checks | Passed |
| 768, 1024, 1280, 1440 and 1920 px | No page overflow or clipped text; 32 px at each side |
| Contrast of the initials | 4.84 to 6.48 |
| Other pages (sample data) | 43 of 45 passed in the combined run. The other two (sidebar focus ring, tablet menu closing) passed when repeated on their own, as in Phase 2 |
| Operation Bulletin list, Operation Details and Notifications at 1920 px, compared with before | Aligned with the page edge, no script errors |

### Check with real data
Done in Chrome on the development PC as an Admin at 1325 px. Nothing was saved or deleted. All 6 customers, the edit form and the delete dialog (cancelled) worked.

The page was blank at first, because the running development server had kept an incomplete copy of `FactoryIcon.jsx`. Refreshing that file fixed it. The code was correct.

### Screenshots
`docs/screenshots/phase-3`: `table.png`, `add-edit.png`, `delete-and-states.png`, `tablet-768.png`, `shared-alignment-1920.png`. Test data only.

### Not tested
- Saving or deleting real customers. They were only viewed.
- Adding, editing or deleting a customer as a normal User through a direct request. This is known to stop the server (S4). The page does not offer it.
- The new alignment of Helper Operation and Edit Sub-Operation was not viewed.
- Browsers other than Chrome, real tablets and screen readers.

## Phase 4 — Season
- **Date:** 2026-12-29
- **Status:** Approved by the user after visual review. Nothing is committed.
- **Scope:** the Season page and the shared parts it needs. The server protection requested with it is a separate change set.

### What changed on the Season page
- One card per customer with initials, name, season count and an Add Season button that opens the form with that customer chosen. Customers without seasons are now listed too.
- Cards open and close one by one, or with Expand All and Collapse All. On screens from 1280 px they form two columns, each read downwards A to Z.
- Each season is a tile with its stored name, its ID and a menu with Edit and Delete. Seasons keep the server's order. Two seasons with the same name stay separate.
- Colour and icon follow the name: Spring, Summer, Fall or Autumn, and Winter, also with years or prefixes ("Winter 27", "SUMMER26"). Names with no season, or with two ("Spring/Summer 26"), are neutral.
- Search covers customer, season and ID, and words can be combined ("jupiter winter"). It opens closed groups that contain a match and shows real counts. Clearing it restores what was closed before.
- Loading, empty, no-match and load-error states. Only Admin and SuperAdmin see actions, as before.

### Add and edit
- Both open in the right-side drawer. Adding several seasons at once still works: each has its own field.
- **Changed:** a typed name is saved directly. Before, it was ignored unless the small "+" was pressed first, also when editing.
- **Changed:** the customer is shown but locked when editing. The old form let people choose another customer, but the server never saved that choice (D9 in `SECURITY_AND_DEFECTS.md`).
- When editing, names under 3 characters are refused in the form, because the server already refuses them.

### Files changed
- **Page:** `admin/AddSeason`; new `admin/SeasonGroup`, `admin/SeasonDrawer` and `utils/seasons`.
- **Shared:** `useSeasons` (loading and error; also used by the Style page), `ui/ActionMenu` (keyboard support; also used by the Innovations folders), `ui/FormField` (lists of fields), `tailwind.config.js` (season colours), `routeMeta.js`.
- **Customer page:** only the delete dialog text, to match the new server rule.

### Deleting a season
The dialog names the season and its customer. The server refuses to delete a season that still has styles or layouts, and the page shows the reason. **Release Set 3 before or with this page**, because both delete dialogs promise that protection.

### Checks
Same method as before: real server code, separate temporary databases, made-up records.

| Check | Result |
|---|---|
| `npx vite build` (to a temporary folder) | Passed |
| `npx eslint .` | 267 errors, 49 warnings. Phase 3 had 275 and 51. No file has more errors than before |
| Season page: 60 checks, including add, edit, delete, search, grouping, keyboard, repeated clicks, server failures and roles | Passed. Saved records confirmed in the database |
| Customer page: 51 checks; Factory page: 60 checks | Passed |
| Customer and season deletion protection: 28 checks | Passed. Details in `SECURITY_AND_DEFECTS.md` |
| 768, 1024, 1280, 1440 and 1920 px | No page overflow, clipped text or wrapped buttons; 32 px at each side |
| Contrast of the season icons | 6.37 to 7.15 |
| Other pages (sample data) | 42 of 45 passed in the combined run. The other three (sidebar focus ring, tablet menu opening and closing) passed when repeated on their own |

### Check with real data
Done in Chrome on the development PC as an Admin at 1325 px. Nothing was saved or deleted. All 10 seasons and 6 customers, the menu, the edit form and the delete dialog (cancelled) worked, with no console errors.

### Screenshots
`docs/screenshots/phase-4`: `page.png`, `groups-and-search.png`, `add-edit.png`, `delete-and-states.png`, `tablet-768.png`. Test data only.

### Not tested
- Saving or deleting real seasons. They were only viewed.
- Adding or editing a season as a normal User through a direct request. From the code, the server never replies (D6). The page does not offer it.
- The new menu keys on the Innovations folders. The menu itself was covered by the check of other pages.
- Browsers other than Chrome, real tablets and screen readers.

## Phase 5 — Style Library
- **Date:** 2026-12-29
- **Status:** Approved by the user on 2026-12-29. Nothing is committed.
- **Scope:** the Style page and the shared parts it needs. The password reset fix is a separate change set.

### What changed on the Style page
- **Grid (default):** cards with the whole drawing, style number, name, description, customer, factory badge, season and number of files. The number of columns follows the width: 2 at 768 px, 4 at 1440 px, 6 at 1920 px.
- **Table:** the same columns as before, plus a small drawing. Below 1280 px the factory shows as its code and the description sits under the name. The chosen view is remembered on that computer.
- **Search and filters:** number, name and description, with factory, customer and season. They work on all styles, not only the visible page. Season buttons show counts that follow the other filters. Sorting is by newest, number or name.
- **Going back:** filters, page and open preview are kept in the address, so they are still there after opening a bulletin and returning.
- **Pages:** 24 styles per page.
- **Quick preview:** drawings, details, operation counts, links to the Operation Bulletin, Operation Details and Layout Files, and downloads of the style's files. It uses existing addresses only.
- **Drawing viewer:** zoom with buttons, mouse wheel, double-click or keys, drag to move, and full screen.
- **States:** loading, no styles, no match, load error, no image yet and image unavailable. Only Admin and SuperAdmin see Add, Edit and Delete, as before.

### Add and edit
- Both open in a wide drawer with all previous fields. The season list still depends on the customer.
- **Changed:** a number or name under 3 characters, and images that are not JPG, PNG or GIF or are over 5 MB, are refused in the form with a reason. The server already refuses them.
- **Changed:** after a failed save, the first wrong field or the error message is scrolled into view.
- The server stores a PO number, but the old form had no field for it. That is unchanged.

### Files changed
- **Page:** `admin/AddStyle`, `pages/StylePage`; new `admin/StyleCard`, `StyleTable`, `StyleFilters`, `StylePreview`, `StyleDrawer`, `StyleImage`, `StyleImageField`, `StyleBadges`, `hooks/useStyleFilters`, `utils/styles`.
- **Shared:** new `ui/ZoomableImage`; `ui/Drawer` (wide size), `ui/FormDrawer`, `ui/FilePreview` (zoom and full screen; also used by the Innovations pages), `useDialogBehaviour`, `useStyles`, `index.css`, `routeMeta.js`.
- **Every page with a drawer or dialog:** the page behind no longer moves when one opens. Before, the hidden scrollbar made it wider.

### Deleting a style
At the time of this phase the server had no protection. It is now built as Set 5 in `SECURITY_AND_DEFECTS.md`.

### Checks
Same method as before: real server code, separate temporary databases, 54 made-up styles, stand-in file storage.

| Check | Result |
|---|---|
| `npx vite build` (to a temporary folder) | Passed |
| `npx eslint .` | 257 errors, 49 warnings. Phase 4 had 267 and 49. No file has more than before |
| Style page: 113 checks on grid, table, search, filters, pages, add, edit, delete, images, files, preview, viewer, roles and server failures | Passed. Saved records confirmed in the database |
| 768, 1024, 1280, 1440 and 1920 px | No page overflow or broken text. The page stays still behind drawers and dialogs |
| Season 60, Customer 51, Factory 60, customer and season protection 28 | Passed |
| Password reset: 31 server and 4 page checks | Passed |
| Other pages (sample data) | 44 of 45 passed in the combined run. The tablet menu check failed there and passed 5 of 5 times when repeated on its own |

### Check with real data
Done in Chrome on the development PC as an Admin at 1536 px. Nothing was saved or deleted. All 16 styles, the preview, table, zoom and full screen were viewed. Style 1750 has a second front image that is missing from storage; it shows "Image unavailable".

Full screen was refused by the browser in the first two tries and then worked every time (3 of 3). The cause was not found. If the browser refuses, a message now says so.

### Screenshots
`docs/screenshots/phase-5`: `grid.png`, `table.png`, `filters.png`, `drawing-viewer.png`, `preview.png`, `add-edit.png`, `delete-and-states.png`, `laptop-1024.png`, `tablet-768.png`. Test data only.

### Not tested
- Saving, uploading or deleting real styles, and the real file storage. Uploads were tested with a stand-in.
- Hundreds of styles. The server sends the full list at once, as before.
- Zooming with two fingers on a touch screen. The buttons work without it.
- Browsers other than Chrome, real tablets and screen readers.

### Refinements after approval (2026-12-29)
Requested by the user with the approval. They are a separate change set.

| Request | Result |
|---|---|
| Card hover and keyboard focus | Hover raises the card; keyboard focus now shows a ring around the whole card |
| Grid or table is remembered | Already there |
| Custom season names in the filters | Season buttons for up to 8 names, a list with full names above that. A season without styles is not listed. A long name no longer widens the table on small screens |
| Long style and customer names | Two lines on the card, the full names as its tooltip, and in the preview |
| Fit to Screen, Actual Size, Reset Zoom | Added to the drawing viewer. The percentage is now of the actual image size. Fit and Reset give the same view, because the viewer opens fitted. Keys: 0 resets, 1 is actual size |
| Search, filters, page and scroll when returning | Scroll position added for the Back button. The others were already kept |
| Lazy thumbnails | Already there |

The delete dialog now states the rule and shows the server's reason. **Release it only together with the style deletion protection (Set 5).** Until then the live server still deletes everything with the style.

### Next
Phase 6 (Machine), started after approval.

## Phase 6 — Machine Management
- **Date:** 2026-12-29
- **Status:** Review. Waiting for visual approval. Nothing is committed.
- **Scope:** the Machine page, the Machine Details page, the QR label and the Excel upload dialog. No server change.

### What changed
- **Header:** Add Machine is the main action; Upload Excel and Download Excel are secondary.
- **List:** all machines in pages of 25. Before, only the latest 10 were shown until you searched.
- **Search and filters:** number, name, type, brand and location, with filters for type, brand, location and status. A filter is hidden while it has only one value, so today the real data shows type and brand. "JUKI" and "Juki" are one choice. Filters and page stay in the address.
- **Table:** number above name, a short type code (DN for double needle), brand, location and status. Below 1280 px the location moves under the brand.
- **Status:** the green check meant "active" or "Available", and the red cross meant anything else. That is unchanged, and the stored status is now written next to it. All 690 real machines are "Available", which comes from the Excel file; the form itself offers Active and Inactive.
- **Row actions:** View, QR label, Edit and Delete are real buttons with tooltips. As before, only Admin and SuperAdmin see them.
- **Add and edit:** in the side drawer with the same fields and rules. An imported status stays selected when editing. Type, brand and location suggest existing values. A second click can't save twice.
- **QR label:** same content, colour and printed size as before. **New:** a labelled Download PNG button; the page had no download before.
- **Upload Excel:** states what the file needs and lists every skipped or failed machine with its reason. The import rules are unchanged.
- **Machine Details:** new layout, same information plus the QR label.

### Fixed along the way
Editing a machine without a purchase or service date failed with a server error, because the form sent an empty text as the date. The form now sends no date.

### Files changed
- `admin/AddMachine`, `PrintableQRCode`, `UploadMachine`, `pages/MachinePage`, `pages/ViewMachinePage`, `hooks/useAllMachines`, `routeMeta.js`; new `admin/MachineTable`, `MachineDrawer`, `MachineBadges`, `utils/machines`. Removed `hooks/useLimitedMachines`, which nothing uses any more.
- Shared parts from the Style refinements: `useListFilters`, `useScrollReturn`, `ui/FilterSelect`, `ui/Pagination`, `utils/downloadExcel`.

### Deleting a machine
**There is no protection on the server.** A direct request deleted a machine used by two operations, together with its links and a needle type (tested). The page refuses to delete a machine that operations use, but it can't see needle records, and a direct request bypasses it. See D14 in `SECURITY_AND_DEFECTS.md`. The server fix needs approval.

### Checks
Same method as before: real server code, separate temporary databases, 690 made-up machines.

| Check | Result |
|---|---|
| `npx vite build` (to a temporary folder) | Passed |
| `npx eslint src` | 247 errors, 46 warnings. Phase 5 had 257 and 49. No file has more than before |
| Machine page: 96 checks on list, search, filters, add, edit, delete, QR, import, export, roles and server failures | Passed. Saved records confirmed in the database |
| QR content | The printed and the downloaded picture were read back square by square. Both match the code for `number \| name \| status` |
| Excel import: valid file, wrong sheet, wrong headings, older .xls, damaged file, other file type, over 10 MB | Added, skipped and failed rows reported; the others refused with a reason |
| User, Admin and SuperAdmin; logged out | Users see the list, search and download only. Logged out: asked to log in |
| 768, 1024, 1280, 1440 and 1920 px | No page overflow, clipped actions or wrapped buttons |
| Style page: 125 checks, including the refinements | Passed |
| Season 60, Customer 51, Factory 60, customer and season protection 28 | Passed |
| Password reset 34 server and 5 page checks; style deletion protection 43 | Passed |
| Other pages (sample data) | 44 of 45 passed in the combined run. The tablet menu check failed there again and passed when run on its own |

### Check with real data
Done in Chrome on the development PC as an Admin at 1536 px. Nothing was saved, deleted, printed or uploaded. All 690 machines, the QR label, the edit form (closed again), the details and the Style page were viewed.

### Screenshots
`docs/screenshots/phase-6`: `machines.png`, `add-edit.png`, `qr-and-details.png`, `import.png`, `delete-and-states.png`, `laptop-1024.png`, `tablet-768.png`, and `style-refinements.png`. Test data only, before and after.

### Not tested
- Scanning a printed label with a phone, and printing on a real label printer.
- Saving, deleting or importing real machines.
- A real .xls file. A stand-in with the same file signature was refused as expected.
- A normal User adding or editing through a direct request. From the code it stops the server (S4).
- Browsers other than Chrome, real tablets and screen readers.

### Next
Phase 7 (Needle & Threads), only after approval.

## Phases 7 to 17 — Remaining pages
- **Date:** 2026-12-29
- **Status:** Review. Nothing is committed. The user asked for all remaining pages in one go, with review afterwards.
- **Scope:** client only. No server file was changed.

### What changed
| Phase | Page | Main changes |
|---|---|---|
| 7 | Needle & Threads | Two tabs with search, side drawer for add and edit, confirmation that names the record |
| 8 | Operation Details | Same style catalogue as Style. Operations in sections that open; machine, needles and threads per sub-operation; add panels; new edit page; technical data in a side drawer. Add Operations has two tabs, Excel and manual |
| 9 | Bulletin library | Style cards with drawing, search, filters and page in the address |
| 10 | Bulletin detail | Collapse all, clear media counts, one upload dialog for video, image and tech pack, with file or camera |
| 11 | Line Layout | Layout library, layout files, create a layout, workstation editor, helper workstations |
| 12, 13 | Attachments, Jig Operations | Were already in the new style |
| 14 | Reports | One page: choose a style, then see, download as PDF or download the technical sheet |
| 15 | Manage Users | Search, filters for role, status and factory, 25 per page, one action menu |
| 16 | Dashboard | Totals, recent styles, shortcuts, operation and file counts, bars by season, customer and machine type |
| 17 | Login, Register, Notifications, Special Videos | New layout, labelled fields, messages next to the form |

### Behaviour that is different
Please check these while reviewing.
- **Upload Folder** is gone. The server never had an address for it (D2).
- **Videos and images page:** shows both kinds. Pictures are no longer turned automatically; there is a Rotate button.
- **Uploads:** the dialog closes after a successful upload. A file is no longer saved under style 1 when the style is unknown.
- **Bulletin:** media buttons with a count of 0 are disabled. The delete button for helper operations is gone, because its address never existed.
- **Create Layout** is shown to Admin and SuperAdmin only, as the server requires. A missing style description no longer blocks it.
- **Save all** on a layout now saves. Before, it called an address that does not exist.
- **Helper workstation, "Delete operation":** removes only the operation. Before, it deleted the whole workstation.
- **Edit sub-operation:** keeps the linked machine unless the machine type changes. Before, the link was lost.
- **Add main operation** always uses the style that is open. The machine choice in "Add sub-operation" is gone, because the server ignored it.
- **Add Operations, manual:** a machine is required, and one list holds one style and one main operation.
- **Add Operations, Excel:** choosing a sub-operation also chooses its main operation, because the server saves sub-operations only with it.
- **Reports** also show operations without a machine, thread or looper. Such a report could fail before.
- **Dashboard:** the donut charts became labelled bars. The style filter offers all styles instead of 20.
- **Notifications:** the totals per type are gone.
- **Special Videos:** search works now. The quality badge is gone.
- **Register:** the typed values, including the password, are no longer written to the browser console. Changing the factory clears the department.
- **Technical Data, Add Media and similar old addresses** explain where the function is now.

### Removed files
Replaced and no longer used: `AddNeedle`, `AddThread`, `UploadMaterial`, `CameraOrBrowse.jsx`, `ImageCaptureorBrows`, `TechPackUploader`, `FolderDocumentsUploader`, `AddSubOperation`, `AddMedia`, `EditWorkstation`, `GeoShapes`, `admin/EditMainOperation`, `superAdmin/NewNotifications`, `superAdmin/OldNotifications`, `AddMediaPage`, `DocumentGallery`, `AddTechnicalDataPage`.

### Checks
Real server code with separate temporary databases and stand-in file storage. Test data only.

| Check | Result |
|---|---|
| Vite build (to a temporary folder) | Passed |
| `npx eslint .` | 41 errors, 13 warnings. Phase 6 had 247 and 46 |
| Needle & Threads: add, edit, delete | 5 checks passed |
| Operation Details: add, edit, technical data, delete, normal User | Passed |
| Add Operations: wrong file, Excel without an OB sheet, partial selection, manual list, helper | Passed. SMV values confirmed in the database |
| Bulletin: open, drag, unsaved order, upload image, camera photo, camera video, full view, delete image | Passed |
| Bulletin: save a new order | **Refused by the server, as before (D1).** The request is unchanged |
| Layout: create, save one, save all, delete workstation, normal User refused | Passed |
| Helper workstations: add, assign, remove, delete | Passed |
| Layout files, Attachments and Jig Operations: add folder, upload, delete file | Passed |
| Reports: view, PDF, technical sheet | Passed. The downloaded files were not compared with files from the old page |
| Users: search, reset password, change role, block, unblock, delete | Passed |
| Login, wrong password, Register | Passed |
| Notifications, Special Videos, Dashboard totals | Passed |
| 768, 1024, 1280, 1440, 1920 px and a normal User | No page overflow, unnamed buttons or unlabelled fields |
| Earlier phases | Machine 96, Factory 60, Customer 51 passed. Style 125, Season 60, customer and season protection 28 passed. One Season check (logged out) was run separately |

### Check with real data
Viewed only, in Chrome at 1536 px as an Admin: Dashboard, Needle & Threads, Manage Users, Operations, operations of style 1558, Add Operations, bulletin library, bulletin of style 1709, Layouts, Reports, Jig Operations. Nothing was saved. Create Layout, Attachments, Notifications and Special Videos were **not** viewed with real data. One fix came out of this: the customer column in "Recently added styles" now lines up.

### Screenshots
`docs/screenshots/phase-7` to `phase-17`. Test data only. Before and after use different sample records.

### Not tested
- The pages listed above with real data.
- Real cameras, tablets, phones and browsers other than Chrome. A simulated camera was used.
- Uploads to the real file storage, and large files.
- Playing videos from storage: the test data had no real video files.
- Password reset (34) and style deletion protection (43) were not repeated. Their server code did not change in this round.
- Slow or failing servers on the new pages, apart from the errors listed above.
- Screen readers, and a complete keyboard-only run.

### Next
Review by the user. Then the decisions listed in `SECURITY_AND_DEFECTS.md`.

## Needles & Threads refinement
Requested by the user after the review of Phase 7. Screen only: no server, database, validation or permission change.

- **Navigation:** two tiles with a needle and a spool icon and the number of records. The selected one has an indigo tint and border; the spool is teal.
- **Table:** icon beside each name, larger name, category badges, rows of 49 px, and a tint on the row that has keyboard focus. On phones a thread's description moves under its name.
- **Category colours:** Ball Point violet, Sharp Point teal, Universal indigo, any other value neutral. They are set once in `utils/needleThread.js`.
- **Filter:** needles by category. Threads have no category field, so they filter by status. Choices come from the records, and the filter is hidden while there is only one.
- **Counts:** total, or "3 of 7" while searching or filtering, with a "Clear filters" button. Switching section clears both.
- **Files:** new `NeedleThreadTabs`, `NeedleThreadBadges`, `ui/SewingIcons`; changed `NeedleThreatsPage`, `NeedleThreadList`, `NeedleThreadDrawer` (icon only), `needleThread.js`.
- **Checks on test data:** counts, filter, search with filter, clearing, unknown filter in the address, and widths 390, 768, 1024, 1280 and 1920 px for both sections passed. Add, edit and delete passed again (5). Build passed; no lint problems in these files.
- **Unchanged:** the server still allows deleting a needle type or thread without checking its use, and for any logged-in user (D20).
- **Screenshots:** `screenshots/needles-threads-refinement` (test data).

## View Operations refinement
Requested by the user after the review of Phase 8. Screen only: no server, database, validation, permission, operation order or grouping change.

### Style selection
- Main and sub-operation counts in an indigo and a teal box, and a visible "View Operations" action. The whole card still opens the style.
- Grid and table view, remembered in this browser. Style Library uses the same switch (`ui/ViewSwitch`).
- Toolbar of two rows. Filters, sorting and page are kept until the browser tab is closed, also when returning by the sidebar.
- Operation Bulletin and Layouts use the same catalogue, but keep their look: only a page that passes `storageKey` gets these parts.

### Operations of a style
- Overview with drawing, name, description, factory, customer, season, three counts and the existing actions.
- **No total SMV:** the project has no existing calculation of it, on the client or the server.
- Navigator beside the tables from 1280 px, in a side panel below that. It can be hidden, which is remembered. It lists the operations in their own order, filters by name, marks the current one and ends with the helper operations.
- Expand All and Collapse All. **Behaviour change:** opening one operation no longer closes the others. The open ones are remembered per style until the tab is closed.
- Main operations have an indigo heading, helper operations a violet one. "Add Sub-operation" is a labelled button.
- An open sub-operation shows four panels: machine, needles and threads, remarks, and technical data. The machine type of the sub-operation stands apart from the linked machine. Needle size, needle count, stitches per inch and technical data were already loaded but not shown before. New links lead to the existing video and image pages.
- SMV has at least three decimals and is never rounded. A stored 0 shows as 0.000, a missing value as N/A; before, both showed N/A.
- Icons checked in the code: ruler is technical data, pencil is edit, bin is delete.

### Files
New: `components/operations/` (4 files), `StyleCatalogueTable`, `ui/MetricTile`, `ui/ViewSwitch`, `hooks/useCurrentSection`, `hooks/useStoredView`. Changed: `ViewOperation`, `ViewOperationBulleting`, `SubOperationTable`, `StyleCatalogue`, `admin/StyleFilters`, `admin/AddStyle` (shared switch only), `useListFilters`, `useStyleFilters`, `utils/format`.

### Checks on test data
- 45 checks of both pages passed: views, filters, returning, navigator, expanding, search, panels, SMV, and widths 390, 768, 1024, 1280 and 1920 px.
- Existing flows passed: add, edit and delete of operations and sub-operations, technical data, no edit controls for a normal User (18), layouts and Excel import (16), Style Library (125).
- Build passed. Lint of the whole project unchanged at 41 errors and 13 warnings.
- Viewed only with real data, at 1568 px: style list and style 1558 (15 main, 158 sub, 18 helper operations).
- Found: the server returns sub-operations in no fixed order (D25). The page shows them as received.

### Not tested
Screen readers, touch devices and browsers other than Chrome. At phone width the table view of the style list scrolls sideways; the cards fit.

Screenshots: `screenshots/view-operations-refinement` (test data).

## Operation Bulletin redesign
Requested by the user after the View Operations refinement. Screen only: no server, database, storage, permission, SMV or operation order change. The code that saves a new order was not changed (D1 stays open).

### Style selection
- Same catalogue as View Operations: indigo and teal counts, "Open Bulletin", grid and table, filters and scroll position kept.
- Styles without sub-operations are marked "No operations yet".
- **Video and image counts are not shown here.** No existing address returns them for all styles, and asking per card would be expensive. Proposal below.

### Bulletin of a style
- Overview with drawing, details and five counts: main, sub and helper operations, videos and images.
- Navigator with the videos and images of each main operation. Below 1280 px it opens in a side panel.
- Filters: all, with videos, with images, without reference media. Reordering is off while a filter or search is active, because positions only make sense in the full list.
- Indigo video and teal image buttons with counts. "No video", "No image" and "No reference media" replace switched-off buttons.
- SMV as in View Operations. A missing SMV shows N/A; before, it showed 0.00.
- A narrow table shows the machine type under the name.

### Operation reference viewer (replaces the gallery pages)
- One player as the main content; other operations of the group beside it, in the order of the bulletin. Previous and Next go on into the next main operation.
- Play, pause, seek, volume, full screen, speed 0.25 to 2, back and forward 5 seconds, repeat, rotate, small window. Nothing starts by itself. Speed, sound and repeat are kept from one video to the next.
- Clear messages for a missing file, a format that can't be played, storage that does not answer, and a lost connection.
- The player connects again by itself when the server has lost the connection (D27).
- Upload and delete follow the same rules as before.
- The address holds the operation, the style and where it was opened from. The menu and breadcrumb stay with Operation Bulletin, View Operations or Report. Old links still work.

### Files
New: `components/media/` OperationReference, VideoPlayer, ReferenceImage, OperationPlaylist, ReferenceMaterials, MediaStatus; `hooks/useStyleOperations`, `utils/referenceLinks`, `utils/mediaFailure`. Removed: `media/MediaGallery`. Changed: `ViewLayout`, `ViewWorkstations`, `HelperWorkstations`, `BulletinOperations`, `StyleCatalogue(Table)`, `components/operations/`, `ViewOperation`, `SubOperationTable`, `Report`, `Header`, `Sidebar`, `AppLayout`, `PageHeader`, `routeMeta`, `BackLink`, `FileThumbnail`, `useMediaList`, `operationMedia` and the five media pages.

### Checks on test data
- 94 checks passed: filters, navigator, returning, playback, jumping, slow speed, repeat, several videos, images only, no media, missing files, upload, delete, normal User, and widths 390 to 1440 px.
- Played through the streaming code of `server/index.js` with stand-in storage, including a 318 MB video of 3 minutes.
- Existing flows passed: layouts and Excel (16), edit flows (18), bulletin (13, apart from D1), helper workstations (6), folders (8), manual entry and special videos (7), needles (5), Style Library (125), and View Operations (44 of 45; the other one shows the right SMV values, but the server returned the rows in reverse order, D25).
- Build passed. Lint of the whole project unchanged at 41 errors and 13 warnings.
- Viewed only with real data: style list, style 1459, and a stored video of 72 MB with play, jump, half speed and Back.

### Not tested
Touch devices, iPhone and Safari, screen readers, and saving a downloaded file. The download uses the same address and code as before; when the server is on another address than the page, browsers may open the file instead of saving it.

### Proposals, not started
- Return the video and image counts of each style with the existing style list.
- Fix D25, D26 and D27 on the server.

Screenshots: `screenshots/operation-bulletin-redesign` (test data).

## Operation Bulletin final polish
Requested by the user after the visual approval of the redesign. Screen only: no server, database, streaming, permission or data change.

### Style selection
- "Open Bulletin" is solid indigo on hover and keyboard focus, darker while pressed. It follows the card, not its enlarge button. View Operations uses the same card and gets the same states.
- Lower count boxes. "Main ops" and "Sub-ops" stay on one line; the full names are kept for screen readers and as a tooltip.

### Bulletin
- The navigator list scrolls along, so the current group is always visible in it. On screens without the navigator, and on phones, a small button at the bottom right opens the same list from anywhere on the page.
- "Video files" and "Image files" count files. The filters count operations.
- "Reference media coverage" is the share of sub-operations and helper operations with at least one video or image, rounded down. It is not a measure of production.
- Counts checked against the stored file lists of styles 1459 and the style with ID 42: 594 lists, no difference.

### Viewer
- The two columns were already there, from a window width of 1280 px. Checked at 1280 (two columns) and 1279 (list folded below).
- The user moved Reference materials above the player; this was kept. It now has three columns on wide screens, which brings the player up.
- Videos keep their shape: portrait and landscape are shown whole.
- SMV with "min". Main operation, style and ID are only in the heading. An empty remark, also one stored as "-", is left out.
- File names break after a separator. The chosen file shows its whole name, others have it as a tooltip.
- **Needle size and count:** the forms that add an operation ask for "Needle size" but store it as needle_count (D28). Without a separately stored size, the viewer now calls that number "Needle size". Before, it showed "Needle count 18" for a single needle machine. Of all real sub-operations, 2,165 have only this one number, and none looks like a real count.

### Focus Mode
Hides the menu, header, operation list and file list. Keeps the title, specifications, player and Previous/Next, also when moving to another operation. Escape or the button leaves it. It does not interrupt a playing video and is separate from full screen. Not offered on phones, where the page has no room to gain.

### Checks on test data
- 41 new checks passed: button states, one-line labels at 390 to 1920 px, coverage, navigator while scrolling, video shapes, technical fields, Focus Mode, small window.
- The 94 checks of the redesign passed again: playback, seeking in a 317 MB video, speed, repeat, full screen, switching, returning, several videos, images only, no media.
- Other flows passed: Style Library (125) and the older groups (76, apart from D1). View Operations 44 of 45; the other one shows the right SMV values in reverse order (D25).
- Build passed. Lint of the whole project unchanged at 41 errors and 13 warnings.
- Viewed only with real data: style 1459 and one of its operations.

### Not tested
Touch devices, iPhone and Safari, screen readers.

### Questions for the user
- D28 and D29 in `SECURITY_AND_DEFECTS.md`.
- View Operations still says "Needle count" for the same number. It was outside this request.

Screenshots: `screenshots/operation-bulletin-polish` (test data).

## Layouts refinement
Requested by the user: the card format and improvements of Operation Bulletin on the Layout page. Screen only: no server, database, upload or permission change.

### Style selection
- Same cards as Operation Bulletin: "Layout files" box, "Open Layouts" with hover, pressed and focus states, and a tag for styles without layout files.
- Grid and table view, remembered separately from the other pages. Filters, sorting and scroll position are kept on return, and the last opened style is marked.
- Uploading is one button on the card and in the table. Before, it was the only entry of a three-dot menu.
- The file counts were compared with the real file lists of all 16 styles: no difference.

### Files of a style
- The style overview with drawing, factory, customer, season and file count, above the list of files.

### Files
Changed: `Layouts`, `media/TechPackList`, `StyleCatalogue`, `StyleCatalogueTable`, `operations/StyleOverview`, `useStoredView`, `LayoutAttachmentPage`, `TechPackGallery`. All three style lists now use one card, so the older variant was removed from `StyleCatalogue`.

### Checks on test data
- 39 new checks passed: cards, table, upload from both, returning, overview, download, no files, unknown style, normal User, and widths 390 to 1920 px.
- Passed again: layout creation and Excel import, layout file upload and delete, bulletin, Style Library (125). View Operations 44 of 45: the other check expects sample values that were not loaded.
- Build passed. Lint of the whole project unchanged at 41 errors and 13 warnings.
- Viewed only with real data: the style list and the files of style 1030842.

Create Layout and the workstation pages were not changed.

Screenshots: `screenshots/layouts-refinement` (test data).

## Attachments redesign
Requested by the user. Screen only: no server, database, storage or permission change.

### Main page
- Folders are shown as collections: cover, number of files, videos and images, last update, and "Open collection" with hover, pressed and focus states. Creating, renaming, deleting and uploading work as before.
- The cover is the newest image, otherwise a picture from the newest video, otherwise a drawn folder in teal, amber, blue or violet.
- "Recently shared" shows the six newest files of all collections.
- The search also finds file names and descriptions. Search and order stay in the address, so they are kept on the way back.
- The server sends the folders without counts, so the client asks for the files of each folder, four at a time.

### Collection and viewer
- Overview, clear tabs with counts, search, order, and cards with "Watch demonstration" or "View image". Download and Delete are in the menu of the card.
- The viewer uses the player and image view of Operation Bulletin, with the other files beside it, or folded below it under 1280 px. It has its own address: `/innovations/attachments/:folderId?media=:id`.
- Delete is only offered for one's own files. The server always refused the others.

### Upload window (also used by Jig Operations)
- Previews, sizes, destination, formats, the 500 MB limit of the database, guidance for the description, and a summary when something fails. The same file is not added twice and a double click does not send twice.
- OGG is no longer offered: the server always refused it.
- The typed name is now really stored (D31).

### Missing previews
- Many phones store the index of an MP4 or MOV at its end. The preview read only the first 1.5 MB, so there was nothing to show. It now reads that index as well. This helps every page with video previews.
- Files that are gone from storage or can't be read show "Preview not available", and the viewer says why.
- Not yet confirmed with the real files: the login of the test browser had ended.

### View Operations
- "Needle count" is now "Needle size", by the same rule as in the bulletin. An operation where both were entered shows both. No data changed.

### Checks on test data
- 91 new checks passed: 18 main page, 17 collection, 17 viewer, 9 states, 4 access, 13 upload, 13 for widths 390 to 1920 px.
- Passed again: Jig Operations, special videos, bulletin and its viewer (94 and 41), Layouts (39), Style Library (125). View Operations 44 of 45 and the bulletin order saving (D1) as before.
- Build passed. Lint of the whole project unchanged at 41 errors and 13 warnings.

### Not tested
Touch devices, iPhone and Safari, screen readers, real uploads to storage, and the real files.

### Proposals, not started
1. **Factory badges and filter.** A file stores who uploaded it and a folder who created it, both as a user number. The server sends only that number, and only admins may read the list of users, so the factory is not available to the page. Smallest change: the two addresses that list folders and files also send the factory of that person. No new database field. It would be the person's current factory, so older files move along when someone changes factory. Storing the factory with each upload avoids that, but needs a new field.
2. **Counts from the server**, instead of one request per folder.
3. **Small preview images** made at upload. Now each card loads the full photo.
4. **Title and collection description.** Both need new fields.
5. The same design for Jig Operations: done, see the next section.

Screenshots: `screenshots/attachments-redesign` (test data).

## Attachments final polish and Jig Operations
Requested by the user. Screen only: no server, database, storage or permission change.

### Start page
- Order: search and sorting, "Recently shared", then "Innovation collections" with the number of collections.
- The search covers collection names, file names and descriptions. It shows "Matching media" and "Matching collections" with counts. A collection whose files match opens on those files.
- "View all" opens all files of all collections (`?view=media`), with the tabs, search, order, download and delete of a collection. It uses files the page has already read, so it needs no new request.
- A collection card shows a folder with a picture from its files sticking out. Without a usable picture the sheet stays blank. The counts are one line of text.
- A file card in "Recently shared" is one link to the viewer. It shows type, format, and part of the name and description. Both appear in full on hover and keyboard focus; on touch screens they are in the viewer.
- "File not in storage" (grey) means the server does not find the file. "Preview not available" (indigo or teal) means that no preview could be made. This applies to every page with previews.

### Jig Operations
- Uses the same pages as Attachments, set up in `data/folderKinds`. The former `FolderBrowser` and `MediaBrowser` had no other use and are removed.
- Its delete button also appears only for one's own files now. The server always refused the others.

### Factory of a collection or file
Not reliably available, so no badges and no filter.
- The tables of files and folders have no factory. They store the user who uploaded or created.
- A user has a factory, but only the current one. After a transfer, older files would show the wrong factory.
- The lists the pages use do not send a factory. Attachments sends user numbers; the jig folder list also sends the name of its creator.

Needed, as a separate change to approve:
1. A factory field on `attachment_media`, `attachment_folders`, `jig_operation_media` and `jig_folders`, linked to the factory master data, filled by the server from the logged-in user.
2. The lists send that factory with its name.
3. A decision for existing records: leave them without a factory, or let someone assign it. Not guessed from the uploader.
4. A decision whether a collection belongs to one factory, or shows the factories of its files.
Then badges and a filter can be added to the pages.

### Checks on test data
- 105 checks passed for Attachments and the same 105 for Jig Operations, at 390, 820, 1280, 1440 and 1920 px.
- Passed again: bulletin and its viewer (94 and 41), Layouts (39), Style Library (125), layout files, Excel, technical files, operation details, dashboard, manual page, special videos, needles, helpers. View Operations 44 of 45 (D25) and the bulletin order saving (D1) as before.
- Two bulletin checks failed twice and then passed without a change: "Next" went back from one operation to the one before it. That is what happens when the server returns the operations in reverse (D25). The reversed answer itself was not recorded this time.
- Build passed. Lint of the whole project unchanged at 41 errors and 13 warnings.

### Not tested
Touch devices, iPhone and Safari, screen readers, real uploads to storage.

Screenshots: `screenshots/attachments-final` (test data).

## Upload progress
Requested by the user. Screen only.

- Every upload in use now shows a bar with the percentage and the time left. New: images of a style, the machine Excel file, the operations Excel file. Already there: operation photos, videos and technical files, layout files, collections, special videos.
- All use `ui/UploadProgress` and `utils/uploadProgress`. At 100% the bar says what the server is still doing, such as saving to cloud storage; the server does not report a percentage for that part.
- Saving a style without a new image shows no bar.
- Checked on a slowed connection with test data: 28 checks for the three new uploads, a special video, a collection file and a layout file. Existing upload and Style Library checks passed again. Lint unchanged at 41 errors and 13 warnings.
- Not tested: real uploads to storage.

Screenshots: `screenshots/upload-progress` (test data).

## Dark mode
Requested by the user. Screen only.

- A sun or moon button in the header, and on the login and registration pages, switches the mode. The choice is saved in the browser, not with the account. The app starts light until someone chooses dark, and does not follow the setting of the computer.
- All colours of both modes are in `client/theme.colors.js`. Pages have no `dark:` classes.
- Always light: printing, drawings and photos on their white background, and the QR code. The video player and image viewer were dark already.
- `public/theme.js` sets the mode before the page is drawn, so there is no white flash.

Checks on test data:
- Text contrast measured in dark mode on 25 pages, and in 22 dialogs, drawers, menus and other states: at least 4.5:1, or 3:1 for large text. Text on pictures and disabled controls are left out.
- Light mode compared with the build before: the same colours on every element of 24 pages.
- Switching, reload, a second tab and printing. Regression checks of all modules passed, except the known order defect (D1). Lint unchanged at 41 errors and 13 warnings.

Not tested: real phones and tablets, Safari, and a printed page on paper. The internal test page `/test` has fixed light colours.

Screenshots: `screenshots/dark-mode` (test data).

## Frosted Indigo theme (experiment)
Requested by the user, not approved yet. Colours and surfaces only. Starts after commit 8a76e89, so discarding the uncommitted client changes returns to the look before it.

- One palette on every page, in both modes: navy to indigo to lavender. Status, season, factory code and media type colours keep their meaning.
- Glass: cards are see-through over a soft glow behind the page. The header, menus and the background of dialogs blur what is behind them. With "reduce transparency" set on the computer, cards, dialogs, menus and the header are solid.
- The page heading shows the icon of its module.
- Dark mode was made lighter after the first review: background, panels, borders and secondary text. Text contrast was measured again in dark mode.

Checks on test data: text contrast on 24 pages and in dialogs, forms, menus, login and phone size in both modes, measured against the least favourable colour of the glow. Regression checks of all modules pass, except the known order defect (D1). Lint unchanged at 41 errors and 13 warnings.

Not tested: speed on older factory computers, real phones and tablets, Safari.

Screenshots: `screenshots/frosted-indigo` (test data). They replace the colours shown in `screenshots/dark-mode`.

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
| Q1 | Confirm actual framework, UI library and reusable component structure | Answered in the Phase 0 audit |
| Q2 | Confirm existing factory department action and all current factory records | Action confirmed: "+" manages departments. Factory records not reviewed; they load from the API |
| Q3 | Review detailed Line Layout, Reports, Dashboard, Login and other unseen screens | Reviewed with sample data; Line Layout workspace needs a real layout in Phase 11 |
| Q4 | Confirm which dashboard/media availability measures exist in current data | Mostly answered: counts, season, customer, machine and media totals exist. Accuracy against real data not checked |
| Q5 | Keep DM Sans and Space Grotesk, or use a local system font? | Answered: keep the existing fonts |
| Q6 | Keep the sidebar order, or move Operation Bulletin and Layout to the top? | Answered: keep the current order |
| Q7 | Accept the contrast adjustments listed in the audit? | Answered: yes |
| Q8 | Factory: table only, or an optional card view too? | Answered: table only |
| Q9 | Which phase should cover Notifications, Special Videos and the camera page? | Done together with Phase 17 |

### Existing problems
| ID | Problem | Status |
|---|---|---|
| B1 | `client/.env` on the development PC points to the live server, so local testing would change live data | Resolved: it now points to `localhost:4000` (changed by the user). A production build needs the live address |
| B2 | Bulletin detail: saving a new operation order sends `operation_id`, but the server requires `workstation_id` and rejects it (found by reading the code) | **Open defect, for separate investigation.** Saving logic not changed |
| B3 | Undefined names: `UploadMachine.jsx:85,94`, `useOperations.js:30`, `VideoPage.jsx:8,19`. Hook inside a callback: `AddLineLayout.jsx:414` | `UploadMachine` fixed. The other two files are unused; the hook was fixed when Create Layout was rebuilt |
| B4 | Server-side access checks need a separate security review | Moved to `SECURITY_AND_DEFECTS.md`. The Phase 1 server changes are uncommitted and need review |
| B5 | Bulletin library cards cannot show drawings, factory or customer names without a server change or a second request to the style list | Proposal |
| B6 | Delete Main Operation is shown to every role in `ViewOperation.jsx` | Fixed |
| B7 | Reports: media buttons are shown to Admin but not SuperAdmin (`Report.jsx:647`) | Fixed, not tested with a real report |
| B8 | Bulletin library delete dialog says "machine" instead of "layout" (currently unreachable) | Fixed |
| B9 | Read requests, test addresses and role gaps on the server | Moved to `SECURITY_AND_DEFECTS.md` (S5 to S7) |
| B10 | Invalid forms might still be processed by the server | **Not a defect.** Tested: invalid requests are refused and not processed |
| B11 | The client calls addresses the server does not have: `workstations/deleteHelper`, `workstations/delete-helper-suboperation`, `workstations/rename-helper-workstation`, `subOperationMedia/uploadFolder`, `subOperationMedia/deleteFolderDocument`, `layout/save-operations` (found by reading the code) | The redesigned pages no longer call them |
| B12 | The server never replies when deleting a main operation fails (`deleteMo`), so the page keeps waiting | Open |
| B13 | Deleting a customer or season also deletes its styles | Open, D7 in `SECURITY_AND_DEFECTS.md`. **Fixed locally** (Set 3), awaiting review |
| B14 | Deleting a style deletes its operations and layouts, and can lose drawings even when refused | Open, D10 in `SECURITY_AND_DEFECTS.md`. **Fixed locally** (Set 5), awaiting review |
| B15 | One image record of style 1750 points to a file that is missing from storage | Open, D15 in `SECURITY_AND_DEFECTS.md`. The record was not changed |
| B16 | Deleting a machine also deletes its operation links and needle records | Open, D14 in `SECURITY_AND_DEFECTS.md`. Protection proposed |
| B17 | More server defects found while building Phases 7 to 17 | Open, D19 to D24 in `SECURITY_AND_DEFECTS.md` |

## Initial decision log
- Security and backend fixes are tracked in `SECURITY_AND_DEFECTS.md`, separate from UI work. No backend change without review.
- Use existing system and preserve business behavior.
- Establish shared design rules first; use Factory as a pilot.
- Work incrementally and require review between phases.
- Keep new backend-dependent enhancements separate from UI redesign.
