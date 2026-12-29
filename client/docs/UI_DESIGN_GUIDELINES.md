# UI/UX Design Guidelines
**Project:** Concord Group — Operation Bulletin & Line Layout  
**Direction:** Modern Enterprise + Vibrant Knowledge Hub  
**Status:** Proposed baseline for adoption following codebase audit

## 1. Design principles
- Make knowledge easy to discover, understand and reuse between authorized factory teams.
- Prefer clear structure, readable data, purposeful color and familiar controls over decoration.
- Use clean enterprise tables/forms for administration, visual catalogues for garments, media-first cards for innovations, and structured engineering workspaces for operations/layouts.
- Keep a light neutral content background and deep navy navigation. Remove distracting geometric sidebar backgrounds and pervasive pale lavender gradients.
- Avoid excessive glass effects, shadows, generic KPI cards, unnecessary badges, decorative progress bars and redundant copy. Each element must help a user find, read or act.
- Design for daily IE use: efficient scanning, keyboard operation, quick previews and predictable feedback.

## 2. Visual tokens
Integrate these into the current theme/token mechanism; don't scatter hex values across components. Where the existing brand requires adjustments, propose them explicitly.

| Token | Value | Use |
|---|---|---|
| Primary | #4F46E5 | Main action, selected navigation |
| Primary hover | #4338CA | Hover |
| Primary pressed | #3730A3 | Active |
| Primary tint | #EEF2FF | Selected surfaces |
| Sidebar | #172554 | Navigation |
| Sidebar hover | #253B68 | Navigation hover |
| Violet | #7C3AED | Style/innovation accents |
| Blue | #2563EB | Links, information, media actions |
| Teal | #0891B2 | Visual/media accents, not small white text |
| Background | #F1F5F9 | Application canvas |
| Surface | #FFFFFF | Cards, tables, drawers |
| Surface subtle | #F8FAFC | Secondary panels |
| Text | #0F172A | Headings and primary text |
| Text secondary | #475569 | Supporting information |
| Text muted | #64748B | Metadata |
| Border | #CBD5E1 | Inputs and clear boundaries |
| Divider | #E2E8F0 | Internal separators |
| Success | #047857 | Success text/action |
| Success tint | #ECFDF5 | Success background |
| Warning | #92400E | Warning text |
| Warning tint | #FEF3C7 | Warning background |
| Danger | #B91C1C | Destructive action |
| Danger tint | #FEE2E2 | Destructive background |
| Disabled bg | #E2E8F0 | Disabled controls only |
| Disabled text | #94A3B8 | Disabled controls only |
| Focus | #2563EB | Visible keyboard focus |

Use color sparingly and semantically. Do not use colors alone to communicate status. Verify actual contrast (WCAG 2.2 AA: 4.5:1 normal text, 3:1 large text and applicable UI boundaries). Do not use light teal/amber as white-text backgrounds without testing contrast.

### Seasonal accents
Spring: #166534 on #DCFCE7; Summer: #92400E on #FEF3C7; Fall: #9A3412 on #FFEDD5; Winter: #1E40AF on #DBEAFE. Include season names; other values use a neutral treatment. Never change the stored season name.

### Typography
Use the project's existing font if suitable, otherwise a locally available Inter/Segoe UI/system sans-serif stack. Avoid adding external font requests without approval.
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
- Use available width, without excessive blank areas or fixed-height empty containers.

## 3. Application shell
- Deep navy sidebar with logo, legible labels, consistent icons, collapsible sections and distinct active item.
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
- Use actual stored images, not stock images that could misrepresent a garment or method.
- Show an intentional fallback for missing/unavailable media. Grid and list views suit catalogues; administrative tables remain available.
- Icons and accent colors should aid recognition. Never add decorative progress indicators or random statuses.

### Forms, dialogs and drawers
- Use labeled inputs (not placeholder-only labels), grouped sections, consistent field spacing and inline validation.
- Use drawers for simple master-data forms where compatible; dedicated pages or dialogs for complex edits.
- Preserve required fields, validations, dependent dropdowns, default values and existing save/cancel behavior.
- Handle unsaved changes and confirm destructive operations with the record identity. Errors must be actionable without exposing sensitive internals.
- Modal/dialog focus trapping, Escape close where safe, return focus to originating control, accessible labels.

### Media
- Thumbnail aspect ratio: 4:3 for catalogue previews; 16:9 for video where appropriate. Use contain for technical drawings/charts, crop only when content remains meaningful.
- Lazy-load previews; avoid downloading all large videos eagerly. Use existing authorized media endpoints, and handle playback failure.
- Show type, filename, size and date when available; show origin factory/style/operation only if present and authorized.
- Accessible viewer: keyboard navigation, image zoom, video controls, fullscreen, existing download permissions.
- Reuse current upload validation and file size/type restrictions. Support progress and retry only as supported by the implementation. No fake upload successes.

### System states and micro-interactions
- Loading: geometry-matched skeleton or concise spinner.
- Empty: explain no records vs. no search results, with a relevant action.
- Error: clear explanation and safe retry where applicable.
- Feedback: consistent toasts for confirmed success, error and warning; retain inline validation.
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
