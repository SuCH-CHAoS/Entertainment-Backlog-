# Component maintenance guide

Status: Implemented phase-3 presentation primitives. Review results belong in the [development report](../development/DEVELOPMENT_REPORT.md); this guide describes behavior, not an accessibility certification. Follow the [UI/UX specification](UI_UX_SPECIFICATION.md) for visual direction and acceptance criteria.

Components live under `src/lib/components/ui`; the shared header/footer live under `src/lib/components/layout`. Shared styles use `src/lib/styles/tokens.css`, `app.css` and `components.css`. Import individual components rather than introducing a component framework.

## Actions and fields

| Component       | API and behavior                                                                                                                                                                                                                                                             |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`        | Required `children` snippet; `variant="primary"` or `"secondary"`. Defaults to native `type="button"`; explicitly choose `submit` for form submission. `busy` disables repeat activation and sets `aria-busy`; supply meaningful visible text. Native `disabled` also works. |
| `ActionLink`    | Required real `href` and `children` snippet; same variants. Renders an anchor, with no disabled-link mode. Use only destinations that exist.                                                                                                                                 |
| `TextField`     | Required `id` and `label`; optional `hint`, `error`, string `value`. Supports text, search, email, password, tel and url input types; defaults to text.                                                                                                                      |
| `SelectField`   | Required `id`, `label` and `children` snippet containing native options/option groups; optional `hint`, `error`, string `value`. Single selection only.                                                                                                                      |
| `CheckboxField` | Required `id` and `label`; optional `hint`, `error`, boolean `checked`. The visible label activates the native checkbox.                                                                                                                                                     |

These wrappers forward native attributes and event handlers, including `name`, `required`, `disabled`, ARIA attributes and `data-*` attributes where applicable. A field's `class` prop applies to its actual control; action classes apply to the button/anchor. Preserve the shared `ui-button`, `field` and `checkbox-field` classes when extending styling.

Fields require unique, stable caller-provided IDs. Reserve `${id}-hint` and `${id}-error` for their descriptions. Existing `aria-describedby` tokens are merged and deduplicated with those IDs. A nonempty `error` sets `aria-invalid="true"` and renders its message once; field errors do not create an additional live region. Forms own validation timing, error-focus movement and any concise result announcement.

`value` and `checked` are bindable. Initialize bound parent state to a string or boolean, not `undefined`, because the fields provide fallback values:

```svelte
<script lang="ts">
	import TextField from '#lib/components/ui/TextField.svelte';
	let title = $state('');
</script>

<TextField id="media-title" label="Title" name="title" bind:value={title} required />
```

Follow the official Svelte guidance for [typed props and rest attributes](https://svelte.dev/docs/svelte/$props), [bindable props and their defaults](https://svelte.dev/docs/svelte/$bindable), and [typed native wrappers](https://svelte.dev/docs/svelte/typescript).

## Navigation and content states

`SiteHeader` supplies the working-title masthead, skip link and current homepage anchors. Mobile navigation uses native `<details>/<summary>` disclosure, so opening the menu and following its links work without JavaScript. Keep the page's main destination at `id="main"`. `SiteFooter` provides the matching return link. Add actual routes when implemented; do not introduce placeholder navigation.

`CategoryChip` takes a required `label`, optional decorative `icon`, and `palette` of paper, blue, lime, pink or graphite. The label carries meaning independently of color; it is a passive label, not a filter button.

`StatusPanel` requires `kind` (empty/loading/error), `title` and `description`; optional `actions` is a snippet of actual actions. Choose `heading="h2"` (default) or `"h3"` to fit the surrounding outline. `announce` defaults to false. Enable it deliberately for a changing result area: it adds `role="status"`; prefer updating an already mounted region. Static examples should remain silent. Loading panels set `aria-busy` only when announcements are off, so an announcement is not held behind a permanently busy region. Avoid duplicate live regions for the same result.

`ProgressMeter` requires `label`; defaults are `value=0`, `max=100`, `indeterminate=false`, with optional textual `unit`. It renders native progress with a visible count. Nonfinite/nonpositive maxima fall back to 1; finite values clamp between 0 and the safe maximum, and nonfinite values fall back to 0. `indeterminate` omits the native value and labels progress as unknown. Do not infer completion from an absent total or announce every tick.

`MediaCard` requires `title`, `mediaType` and `releaseLabel`; optional `href` links only the title, and optional `category` accepts the chip props. It currently renders a fixed-ratio artwork fallback and an `h3` title. It does not retrieve provider metadata, load artwork, calculate release precision or read private library state. Supply explicit unknown/TBA labels as appropriate. Future callers must provide authorized presentation data; the card does not enforce access control.

## Review workflow

Run the development server and open `/design-system`. This fictional component workshop enables client state only during development, sets `no-store` and `noindex, nofollow`, and returns 404 in the production Worker. The public homepage retains server-rendered HTML/CSS without hydration. Workshop controls do not save data or call providers.

1. Tab through the skip link, navigation and controls; check visible focus, native menu activation and checkbox/select keyboard operation. Verify disabled and busy buttons cannot activate.
2. Clear the workshop title and submit; inspect focus, its associated error, and recovery after editing. Change the type/category and reset the example.
3. Review at 320, 375, 768 and 1280 CSS pixels and 200% zoom. Use long titles/category labels and inspect wrapping, control sizes and horizontal overflow.
4. Inspect empty/error/loading and known/unknown progress states with reduced motion and forced colors enabled. Check that labels, borders and focus still communicate state without decorative colors.
5. Disable JavaScript on the public homepage and verify the mobile menu and anchors. Check that the built Worker rejects `/design-system`.

Dialogs, tabs, pagination and a dark theme remain deferred until their actual workflows need them. Add keyboard/focus behavior and review cases alongside each implementation rather than expanding this workshop into unfinished product screens.
