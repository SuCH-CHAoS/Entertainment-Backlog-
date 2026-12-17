# UI and UX specification

Status: Confirmed visual direction from the owner. Component details and budgets are Proposed until reviewed. The initial shell is not the final landing page or authenticated application.

Implemented phase 3: reusable action/form controls, category labels, artwork-fallback media cards, known/unknown progress and empty/loading/error panels; shared masthead/footer; native responsive navigation; expanded spacing, typography, focus and state tokens. See [COMPONENT_GUIDE](COMPONENT_GUIDE.md) for APIs and [PHASE_3_REPORT](../development/PHASE_3_REPORT.md) for measured checks and limitations. Phase 4 adds the public route inventory below and a private owner profile with a monogram. Test email codes replace outbound delivery locally. The [phase 5 library](../development/PHASE_5_REPORT.md) adds an owner-only list and grid, type and group filters, an archive, a manual title form and group management. Categorization uses text and symbols alongside color. Native forms keep invalid drafts and require an explicit choice to remove a group. Public policies and owner content remain pending.

## Identity and tokens

Aim for a 2003–2006 entertainment portal or PC/music magazine: bold condensed headlines, strong grids, crisp rules, metallic details, small label strips and purposeful artwork/collage. Inspiration includes XP-era computing, gaming portals, DVD menus, MP3 players, stickers and cutout imagery. Do not copy a desktop/window manager or reduce the style to generic Y2K.

| Token                | Value   | Intended use                                             |
| -------------------- | ------- | -------------------------------------------------------- |
| Electric blue        | #1677C8 | Identity and large accent areas; verify text contrast    |
| Acid lime            | #D8EA35 | Highlights with graphite text                            |
| Warm paper           | #F4F0E5 | Main light surface                                       |
| Graphite             | #24252B | Body text, dark panels                                   |
| Hot pink             | #F06492 | Secondary highlights with dark text                      |
| Accessible link blue | #07548F | Small links on warm paper; verify in actual combinations |

Implemented supporting tokens include white control surfaces, muted graphite `#55545C`, error red `#A12132`, pale error surface `#FFF0EF`, disabled surface `#E2DFD5` and rule gray `#77736B`. Small blue labels use the darker link color; electric blue remains for large headlines/identity. Normal-text combinations in the phase-3 palette were measured at >=4.5:1, large blue text at 4.09:1 and control rules at >=3:1. This does not certify every future composition.

Use a local condensed system stack (Impact/Arial Narrow with sans-serif fallback) for display, system sans-serif for prose and system monospace for labels. No remote font download in the foundation. Typography must remain readable if the condensed font is unavailable. Establish final self-hosted fonts only after license and loading review.

Avoid generic corporate dashboards, purple SaaS gradients, glassmorphism, blobs, repeated pill cards, continuous backgrounds, CRT distortion and heavy filters. Thin chrome-like separators may be CSS-native; decoration must not overwhelm tasks.

## Layout, navigation and components

Desktop: restrained top masthead, clear primary navigation and content grid. Authenticated navigation covers Dashboard, Library, Search/add, Categories, Collections, Imports, Friends, Calendar and Settings; admin access is separate. Media-type filters support all five types, including explicit distinction between anime and animated series. Mobile: single-column reading, compact menu, stable primary actions; dense tables become accessible scrollable tables or labeled lists. Do not hide essential metadata/actions just to fit.

Build reusable button/link, input/select/checkbox, category chip, media card/row, tabs, filter group, pagination, dialog, progress, notification and empty/error/loading patterns as needed. Use square or modestly rounded corners, consistent borders and strong hierarchy. Categories include text/icon as well as color. Cards show title/type, artwork fallback, source/release precision and relevant personal status without exposing another owner's private fields.

Default compact grids/lists should work on older hardware; paginate rather than loading entire libraries. Explicit image dimensions, responsive images and below-fold lazy loading prevent layout shifts. No large animation or component library. A loading indicator announces progress once rather than chattering to assistive technology; failed searches retain the query and expose retry/manual creation.

## Route inventory and public pages

| Route                | Required final content                                                                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                  | Hero, introduction, five media types, feature showcase, metadata retrieval, imports, gaming integrations, categories/automation, friends/sharing, CTA, creator introduction/link, footer; clearly free |
| `/about`             | Supplied creator introduction/biography/image, project motivation, optional Buy Me a Coffee, simple website link only (no preview/description)                                                         |
| `/login`             | Email or username, password, remember session, forgot password, submit, signup link                                                                                                                    |
| `/signup`            | Username, display name, email, password/confirmation, validation, verification where configured, terms/privacy links                                                                                   |
| `/forgot-password`   | Enumeration-safe request/result states and verified recovery flow                                                                                                                                      |
| `/verify-email`      | Verification success, expired/invalid token and bounded resend states                                                                                                                                  |
| `/privacy`, `/terms` | Owner-reviewed policy text before collecting real user data                                                                                                                                            |
| `/status`            | Dated actual checks for app, database, R2, providers, email and automation; unknown/stale/degraded explicitly distinguished                                                                            |

Do not invent creator/domain/donation URLs. Omit unconfigured optional links instead of sending users to `#`. The join link leads to `/signup`. Hosts without the local opt-in show an availability notice. Status shows a live read result and marks disconnected services explicitly. `/profile` requires a verified session and lets the owner change their display name and biography or sign out.

## Authenticated workflows

Dashboard widgets can later be reordered, hidden and shown, including currently playing/watching, upcoming, recent additions/completions, friends, statistics and collections. Keyboard reorder buttons accompany any drag interaction.

Library: search/filter/sort, compact/grid display, manual add, bulk selection, personal notes/ratings/progress, categories and ownership shown distinctly. Detail pages distinguish title, edition, platform/region release, DLC, seasons and episodes. Unknown dates remain unknown. Category manager supports create/rename/delete/reorder/color/icon/description/type restrictions; deletion previews assignment impact and never deletes media. Collection manager differentiates manual membership from Smart Collection rules.

Import Center: choose file/source → mapping and ambiguity review → preview/corrections → explicit confirmation → durable progress/results. Show additions, duplicates, skipped rows, failures and preserved category names. Never imply preview saved data. Backup restore uses a similar conflict preview.

Friends/sharing: username/partial username/exact public-ID discovery, friend requests, profile visibility, resource audience (private/friends/public/selected), revocation, block/report and independent copy. Copy confirmation states that source notes/ratings/progress are excluded. Settings include profile, privacy, notifications, performance/motion/image quality and connected accounts. Owner Control Desk contains real operational records behind backend admin checks.

Release calendar filters type/category/release context. WHAT'S NEXT?! filters type/category/genre/duration/playtime/release and explains no matching result. Automation history displays reason/source/previous and new values; undo conflicts require resolution. Onboarding offers profile/avatar/import/optional Steam/categories/library tour with skip controls.

## Accessibility and responsive acceptance

Proposed target: WCAG 2.2 AA, verified workflow by workflow rather than claimed globally. Use semantic landmarks/headings, skip link, associated labels, meaningful errors, keyboard access, visible focus, adequate contrast (4.5:1 normal text, 3:1 large text/UI where applicable), zoom/reflow, accessible names and non-color state cues. Mobile controls target at least 44 CSS pixels where practical. Dialogs manage focus and Escape; asynchronous results use restrained live announcements.

Check at 320, 375, 768 and 1280 CSS pixels and 200% zoom with long titles and empty/error content. Honor `prefers-reduced-motion`, supply static GIF views, allow animations off, high contrast, compact layouts and reduced image quality. No motion is required for comprehension. Test dark mode separately when designed; a graphite theme is desired, but its final palette/contrast/default are Proposed and it is not implemented now. The shell uses the light direction only.

Phase-3 reference checks used the current official [Svelte props](https://svelte.dev/docs/svelte/$props), [route rendering options](https://svelte.dev/docs/kit/page-options), [native disclosure reference](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details) and [WCAG reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). The 320 CSS-pixel test checks reflow; the separate CSS-zoom smoke check is not a substitute for full browser zoom and assistive-technology testing.
