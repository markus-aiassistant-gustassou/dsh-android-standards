---
name: dsh-android-standards
description: Use when creating or changing an Android app's native UI, settings controls, themes, accessibility, or localized resources, or when auditing an Android app against these standards. Covers four-language Android resources, native controls, theme tokens, WebView shell copy, and verification on devices.
---

# DSH Android standards

Apply these rules to native Android apps, including WebView shells. Read the
reference that matches the work before editing.

## Rules at a glance

- Every user-visible string exists in four Android resource sets: English in
  `values/strings.xml` (the default), Brazilian Portuguese in
  `values-pt-rBR/strings.xml`, Spanish in `values-es/strings.xml`, and
  Simplified Chinese in `values-zh-rCN/strings.xml`. Follow the Android
  locale. Do not add an in-app language picker; declare `localeConfig` so the
  system per-app language screen can offer the four languages.
- No visible literal lives in a layout, a Java file, or an injected JavaScript
  file. Notifications, diagnostics, raw HTML history, and labels injected into
  a WebView come from resources. Keep format markers, plurals, and array order
  stable, and add a JVM test that compares keys and placeholders across the
  four locales.
- Boolean settings use the native `Switch`. A `CheckBox` is only for choosing
  several items in a list. For a short single-select list use the native
  `Spinner`; use a searchable dialog only for a genuinely long list. Do not
  hand-roll a web select, tabs, or switches.
- Settings with two or more categories are grouped by category. Use the
  app's established native pattern: expandable cards with one open at a time,
  or Material tabs when the project already uses Material Components. Always
  keep settings reachable even when an optional sidebar is hidden.
- Long diagnostic or log text uses a scrollable, selectable view plus a copy
  action. Do not build a resizable web-style log viewer for a phone.
- Use colour and style resources plus the current theme for light, dark, and
  system modes. Avoid hard-coded colours except for documented system bar
  needs. Apply system bar and inset handling on every activity and in
  `onResume`, including the manufacturer-specific override used on devices
  that reset the bars when resumed.
- Native tap targets are at least 48 dp. Icon-only buttons need a localized
  accessible name. Do not add `min-width` or `min-height` that shrinks an
  existing injected touch target.
- WebView code uses stable `data-*` attributes and ARIA roles, never hashed
  CSS class names. Selector failure must fail silently and leave the page
  usable. Put injected labels in string resources and pass them to the script.
  Do not use timers for background notification observation, because paused
  WebViews stop them.
- Put pure rules in plain Java classes tested on the JVM. Before delivery run
  unit tests, lint, and a debug build; install on a development device; check
  the relevant screens in every locale; restore the device state; and have a
  second device confirm visual or touch changes.

## References

| Read | When |
|---|---|
| [references/i18n.md](references/i18n.md) | Adding locale resources, moving hardcoded copy, translating raw files or injected scripts, and checking translation layout |
| [references/settings-controls.md](references/settings-controls.md) | Designing settings categories and choosing native controls |
| [references/theme-accessibility.md](references/theme-accessibility.md) | Changing themes, colours, system bars, insets, labels, or touch targets |
| [references/webview-shell.md](references/webview-shell.md) | Injecting scripts or CSS, bridging JavaScript, or changing WebView behaviour |
| [references/verification-release.md](references/verification-release.md) | Testing on a device, checking localization, scanning for private data, and publishing a release |

Use the bundled deterministic helper to check locale parity:

```bash
node scripts/check-android-locales.mjs --res <project>/app/src/main/res
```

## Before calling the work done

- Every new or changed visible string exists in all four locales and the parity
  helper passes with exit code 0.
- A layout scan finds no literal text, hint, or content description.
- Every boolean setting uses `Switch`; any multi-select list uses checkboxes.
- The settings screen remains reachable with the sidebar hidden.
- Theme and system bar checks pass in light and dark mode on a real device.
- Device verification switched language for every locale touched, then restored
  the device's original locale and app preferences.
- Unit tests, lint, and assemble pass; the privacy scan has zero findings; the
  release tag, APK link, and hashes match.

## When this skill fails

Record one lesson per distinct failure with `learning_log`: name this skill,
what was attempted, the exact error or correction, the expected result, and
the suggested change. Never paste secrets or private device data. If this skill
is maintained in a git repository, update the matching reference or helper in
the same workflow and run its tests.
