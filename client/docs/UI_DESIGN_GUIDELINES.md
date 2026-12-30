# UI/UX Design Guidelines
**Project:** Concord Group — Operation Bulletin & Line Layout  
**Direction:** Modern Enterprise + Vibrant Knowledge Hub  
**Status:** Phases 1 to 5 approved (2026-12-29). The Machine page follows them without new rules

## 1. Design principles
- Make knowledge easy to discover, understand and reuse between authorized factory teams.
- Prefer clear structure, readable data, purposeful color and familiar controls over decoration.
- Use clean enterprise tables/forms for administration, visual catalogues for garments, media-first cards for innovations, and structured engineering workspaces for operations/layouts.
- Keep a light neutral content background and deep navy navigation. Remove distracting geometric sidebar backgrounds and pervasive pale lavender gradients.
- Avoid excessive glass effects, shadows, generic KPI cards, unnecessary badges, decorative progress bars and redundant copy. Each element must help a user find, read or act.
- Design for daily IE use: efficient scanning, keyboard operation, quick previews and predictable feedback.

## 2. Visual tokens
The tokens live in `tailwind.config.js` and the shared classes in `src/index.css`. Use the class names below; don't put hex values in components. `blue` is the indigo brand scale and `gray` is slate, so existing pages follow the theme.

| Token | Value | Use | Class |
|---|---|---|---|
| Primary | #4F46E5 | Main action, selected navigation | `blue-600` |
| Primary hover | #4338CA | Hover | `blue-700` |
| Primary pressed | #3730A3 | Active | `blue-800` |
| Primary tint | #EEF2FF | Selected surfaces | `blue-50` |
| Sidebar | #172554 | Navigation | `sidebar` |
| Sidebar hover | #253B68 | Navigation hover | `sidebar-hover` |
| Sidebar text | #DBE4F5 | Navigation labels | `sidebar-text` |
| Sidebar muted | #A9B9DC | Group headings, icons | `sidebar-muted` |
| Violet | #7C3AED | Style/innovation accents; use #6D28D9 for small text | `violet-600`, `violet-700` |
| Blue | #2563EB | Links, information, media actions | `link` |
| Teal | #0891B2 | Visual/media accents, not small white text | `cyan-600` |
| Background | #F1F5F9 | Application canvas | `canvas` |
| Surface | #FFFFFF | Cards, tables, drawers | `white` |
| Surface subtle | #F8FAFC | Secondary panels, table headers | `gray-50` |
| Text | #0F172A | Headings and primary text | `gray-900` |
| Text secondary | #475569 | Supporting information | `gray-600` |
| Text muted | **#5B6B82** (was #64748B) | Metadata | `gray-500` |
| Control border | **#8290A5** (new) | Inputs and secondary buttons | `control` |
| Border | #CBD5E1 | Clear boundaries other than controls | `gray-300` |
| Divider | #E2E8F0 | Card edges, internal separators | `gray-200` |
| Success | #047857 | Success text/action | `green-600` |
| Success tint | #ECFDF5 | Success background | `green-50` |
| Warning | #92400E | Warning text | `amber-800` |
| Warning tint | #FEF3C7 | Warning background | `amber-100` |
| Danger | #B91C1C | Destructive action | `red-600` |
| Danger tint | #FEE2E2 | Destructive background | `red-100` |
| Disabled bg | #E2E8F0 | Disabled controls only | `gray-200` |
| Disabled text | **#5B6B82** (was #94A3B8) | Disabled controls only | `gray-500` |
| Focus | #2563EB | Visible keyboard focus; white inside the sidebar | `focus` |

#### Approved adjustments (Phase 1)
The user approved adjusting values for readability, keeping the existing fonts and keeping the sidebar order.

| Change | Contrast before | Contrast now |
|---|---|---|
| Muted text darkened, on the canvas | 4.34 | 4.95 |
| Separate, darker border for inputs, on white | 1.48 | 3.24 |
| White bar added to the active sidebar item | 2.34 (indigo on navy) | Not colour alone |
| White focus ring inside the sidebar | 2.84 (blue on navy) | Above 11 |
| Disabled text darkened so labels stay readable | Not measured | 4.40 (disabled controls are exempt) |

#### Shared classes
| Purpose | Classes |
|---|---|
| Buttons | `btn` with `btn-primary`, `btn-secondary`, `btn-success` (neutral, for downloads) or `btn-danger`; `btn-sm`; `btn-tint` for a labelled action in a table row; `icon-btn`, `icon-btn-danger` |
| Form controls | `form-input`, `form-input-sm` (also for selects) |
| Surfaces | `card`, `modal-panel`, `overlay`; shadows `shadow-card`, `shadow-raised` |
| Headings | `page-title`, `section-title`, `eyebrow`, `stat-value` |
| Data | `table-head`, `badge`, `tabs`/`tab`/`tab-active`, `pagination` |
| Menus and hints | `menu`, `menu-item`, `menu-item-danger`; `components/ui/Tooltip` |
| Master data pages | `ui/FormDrawer` with `ui/FormField` for add and edit; `ui/RowActions` for Edit and Delete; `ui/InitialsAvatar`; `hooks/useSingleSave` to prevent double saving |
| Catalogues | `style-grid` (columns follow the width); `admin/StyleImage` for a drawing with its loading, missing and failed states; `admin/StyleBadges` for season and factory |
| Drawings | `ui/FilePreview` with `canZoom` for the full-size viewer |
| Drawer headings | `drawer-title`, `drawer-section` |
| Dialogs and notifications | `components/ui/Modal`; `components/ui/Drawer` for other side panels; `utils/dialogs` (`confirmDelete` takes the record and the button text) |
| Long forms | `ui/FormSection`, `ui/SearchSelect` for a list you can type in, `ui/PasswordInput`, `ui/ErrorNote` for a failed save, `hooks/useLeaveWarning` |
| Style lists | `StyleCatalogue` for every page that starts with choosing a style |
| Counts | `ui/MetricTile`: indigo for main operations, teal for sub-operations, violet for helper operations |
| Grid or table | `ui/ViewSwitch` with `hooks/useStoredView` |
| SMV | `formatSmv` in `utils/format`; `formatSmvUnit` adds "min" where no column heading explains it |
| Media | `media/MediaUploadDialog` (file or camera); `media/OperationReference` for the files of an operation, linked with `getReferenceLink`; `media/VideoPlayer`; `media/PlaylistPanel` for the list beside a player; `ui/FileCard` for one file. Videos are indigo, images teal |
| Page access | `RequireLogin`, optionally with `roles`; it does not replace the check on the server |
| Loading data | `hooks/useServerData` returns the data, its status and a refresh |

Needle categories: use `NeedleCategoryBadge` from `admin/NeedleThreadBadges`, so a category has the same colour everywhere. Sewing icons that Lucide lacks are in `ui/SewingIcons`.

Use color sparingly and semantically. Do not use colors alone to communicate status. Verify actual contrast (WCAG 2.2 AA: 4.5:1 normal text, 3:1 large text and applicable UI boundaries). Do not use light teal/amber as white-text backgrounds without testing contrast.

### Seasonal accents
Spring: #166534 on #DCFCE7; Summer: #92400E on #FEF3C7; Fall: #9A3412 on #FFEDD5; Winter: #1E40AF on #DBEAFE. Include season names; other values use a neutral treatment. Never change the stored season name.

Use `getSeasonStyle` in `utils/seasons.js` for the icon (flower, sun, leaf, snowflake) and colours; classes `season-spring`, `season-spring-tint` and so on. A name with two seasons is neutral.

### Typography
**Decision:** keep the existing fonts, DM Sans for text and Space Grotesk for page titles and large numbers. Avoid adding external font requests without approval.

Implemented sizes: page title 28px (24px on small screens), section title 18px (16px in cards), body and controls 14px (13px in cards and tables), table headers 11.5px. Table headers are below the 12px guide because 12px made the Machine and Style tables scroll further sideways on laptops. Page phases may revisit them.
- Page title: 26–30px, weight 650–700.
- Section title: 18–20px, weight 600.
- Card title: 15–16px, weight 600.
- Body and controls: 14–15px, weight 400–500.
- Table text: 13–14px; metadata: 12–13px.
- Use tabular numerals for SMV/counts; align numeric columns to the right.
- Preserve exact technical operation names, codes, units and numeric precision.

### Spacing and shape
- 4px base scale: 4, 8, 12, 16, 20, 24, 32, 40.
- Page horizontal padding: 24–32px desktop; 16px at smaller widths.
- Card grid gap: 16–20px. Card padding: 16–20px.
- Controls radius: 8px; cards: 12px; dialogs: 12–16px.
- Default control height: 40px; compact tables may use 36px controls with adequate target spacing.
- Restrained shadow for elevation; prefer borders on ordinary surfaces.
- Page content starts at the same left edge on every page. Tables and card grids use the full width; reading and form pages may limit their width but are not centred.
- Use available width, without excessive blank areas or fixed-height empty containers.

## 3. Application shell
- Deep navy sidebar with logo, legible labels, consistent icons, collapsible sections and distinct active item.
- **Phase 1 decision:** the existing order and structure are kept. The next point is a later option.
- Prioritize Dashboard, Operation Bulletin, Line Layout and Operation Details. Group Innovations, Master Data, Reports and Administration logically without removing routes or changing role permissions.
- Sidebar should collapse to icons on desktop; use accessible drawer navigation on smaller screens.
- Keep breadcrumbs, current location, user profile and existing notification behavior.
- Preserve routes and navigation history. Restore filter/search state where practical when returning from detail pages.
- Use existing icon library (or propose a single replacement before adding one). Do not mix icon styles.

## 4. Component standards
### Buttons and actions
- One visually dominant primary action per main task area; filled indigo with white label and clear hover/pressed/focus.
- Secondary: white surface, visible border, dark label. Tertiary: text/link with strong contrast. Danger: red for destructive actions, generally behind confirmation.
- Active buttons must never share disabled opacity, faded labels or grey backgrounds that imply inactivity.
- Add, upload, edit, view, refresh, download and save should use recognizable verbs/icons. Icon-only actions require accessible name and tooltip; use text labels for ambiguous actions.
- Disabled state only when genuinely unavailable; explain why when helpful.
- Loading buttons show progress and prevent duplicate submissions. Do not show success until the request succeeds.

### Tables and grouped data
- Use compact, scan-friendly rows, visible headers, subtle separators, row hover, clear column alignment.
- Sticky headers, sorting, pagination and column responsiveness where supported. Avoid multiple nested scroll areas.
- Keep existing fields/actions accessible; overflow menu for secondary actions.
- Search/filter should provide a result count and clear reset, preserve active criteria on return where practical, and search the correct dataset (not only the current page). Use existing server pagination when available.
- Group headings should show a meaningful title, real item count, explicit expansion affordance and group-level actions. Do not let numerous edit/delete icons clutter each item.
- Preserve operation sequence and drag/reorder behavior if it already exists; never change order just for visual polish.

### Cards and visual catalogues
- Show the entity identity first, then relevant metadata, then primary action. Keep card heights consistent within a grid, wrapping or truncating long text with access to full content.
- Catalogue pages keep search, filters, page and open preview in the address, so they survive going back. Remember only the grid or table choice on the computer.
- Filter counts follow the other active filters. Grey a choice with no results, but keep it visible.
- Use actual stored images, not stock images that could misrepresent a garment or method.
- Show an intentional fallback for missing/unavailable media. Grid and list views suit catalogues; administrative tables remain available.
- Icons and accent colors should aid recognition. Never add decorative progress indicators or random statuses.

### Forms, dialogs and drawers
- Use labeled inputs (not placeholder-only labels), grouped sections, consistent field spacing and inline validation.
- Use drawers for simple master-data forms where compatible; dedicated pages or dialogs for complex edits.
- Use the `wide` drawer for quick previews and for forms with images. After a failed save, bring the first wrong field or the error into view.
- The page behind a drawer or dialog must not move or change its columns.
- Preserve required fields, validations, dependent dropdowns, default values and existing save/cancel behavior.
- Handle unsaved changes and confirm destructive operations with the record identity. Errors must be actionable without exposing sensitive internals.
- Modal/dialog focus trapping, Escape close where safe, return focus to originating control, accessible labels.

### Light and dark mode
- Both modes are set in `client/theme.colors.js`. Use the scale classes, such as `bg-white`, `text-gray-600` and `bg-blue-50`; they change with the mode by themselves. No `dark:` classes and no colour codes in pages.
- `bg-white` is the surface of a card and turns dark. Use `bg-paper` for what stays white: behind drawings and QR codes, and as a veil on dark media.
- Fills from step 400 stay the same in both modes, with white text on 600 and darker. Text steps 100 to 300 are only for dark media, tooltips and filled buttons.
- Check a new screen in both modes.

### Glass surfaces
- Use `card`, `modal-panel` and `menu`. They are see-through and set their own border. Do not add `bg-white` to them.
- Do not add a blur to `card`: lists that open inside it would end up under the next card. Only bars and layers that content scrolls under are blurred.
- `accent-*` is the theme colour for headings, table heads and icon tiles. `accent-tile` is the filled icon.

### Media
- Thumbnail aspect ratio: 4:3 for catalogue previews; 16:9 for video where appropriate. Use contain for technical drawings/charts, crop only when content remains meaningful.
- A collection of shared media uses `collections/*`: a folder with a picture from its files, counts in one line and "Open collection", then a gallery and a viewer. Parts of a page start with `collections/SectionHeading`. A kind is described once in `data/folderKinds`. Counts that could not be read show "–", never 0.
- Lazy-load previews; avoid downloading all large videos eagerly. Use existing authorized media endpoints, and handle playback failure.
- Show type, filename, size and date when available; show origin factory/style/operation only if present and authorized.
- Accessible viewer: keyboard navigation, image zoom, video controls, fullscreen, existing download permissions.
- Every upload shows `ui/UploadProgress` with its percentage, fed by `trackUpload` from `utils/uploadProgress`.
- Reuse current upload validation and file size/type restrictions. Support progress and retry only as supported by the implementation. No fake upload successes.

### System states and micro-interactions
- Loading: geometry-matched skeleton or concise spinner.
- Empty: explain no records vs. no search results, with a relevant action.
- Error: clear explanation and safe retry where applicable.
- Feedback: consistent toasts at the top right, above overlays and beside an open drawer, for confirmed success, error and warning; retain inline validation.
- Hover/transition duration roughly 150–250ms; avoid motion that delays work. Respect reduced-motion preference.
- Visible keyboard focus; do not hide important actions behind hover only. Provide touch-friendly access.

## 5. Responsive behavior
- Desktop (1440/1920): full workspace; catalogue grids adapt to content.
- Laptop (1024/1280): compact navigation/columns and flexible toolbars.
- Tablet (768+): collapse sidebar, stack master–detail panels as needed, preserve access to fields/actions.
- Smaller: navigation drawer, stacked cards/forms, deliberate scrolling only for dense engineering data.
- Test long operation descriptions, long file names, missing thumbnails, numerous rows and varying zoom. No clipped text, overlap or unintended horizontal page scrolling.
- Keep IE detail work efficient: provide compact presentation for data-heavy pages rather than excessively tall cards.

## 6. Technical and accessibility requirements
Use existing rendering framework and styling conventions. Prefer semantic landmarks, buttons, links, table markup, associated labels and meaningful alternative text. Verify keyboard flow, focus, contrast, screen-reader labels, and usable controls on touch. Avoid regressions in authorization, performance, exports, printing and media. Derive all visible values from verified current data; never use dummy records in production.

## 7. Acceptance checklist for every page
- [ ] Uses shared tokens and components.
- [ ] Active/hover/disabled/focus states clearly distinguishable.
- [ ] Hierarchy, spacing and grouping serve the task.
- [ ] Actual records and all existing fields/actions preserved.
- [ ] Loading, empty, error and long-content cases handled.
- [ ] Authorization and existing business behavior unchanged.
- [ ] Responsive and keyboard usable.
- [ ] Relevant build/tests and visual inspection documented.
