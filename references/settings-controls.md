# Settings and controls

Reuse native Android controls before writing a custom one. The WebView is for
the DSH page, not for native settings forms.

## Controls

| Setting shape | Android control |
|---|---|
| Boolean option | `android.widget.Switch` placed in a row with a label and helper text. Do not use `CheckBox`. |
| One value from a short list | Platform `Spinner`, with the label above it and a 48 dp minimum height. |
| One value from a long list | A dialog with a search field and a single-select list. |
| Several values from a list | A list of `CheckBox` items; this is the only normal use of a checkbox in settings. |
| Free text | `EditText` with a visible label and an error line below it. |
| Action | Button with a clear localized label. |
| Log or diagnostic text | Scrollable, selectable `TextView` plus a copy button. Do not add a resizable web-style log panel. |

## Categories and navigation

- Group options into named categories. The app's existing pattern may be a
  set of expandable cards with one open at a time, or native Material tabs if
  the app already uses Material Components. Do not hand-roll a tab strip.
- Keep the expanded category and scroll position across `recreate()` when the
  theme changes.
- A settings action must apply immediately when the screen says it applies
  immediately. Do not rely only on `onResume`.
- Settings must remain reachable when an optional sidebar is hidden. Keep the
  direct gear shortcut on the sidebar and a clearly named fallback gear in the
  page corner when the sidebar is off.
- Use localized labels for every visible control and action. Icon-only
  controls need a localized content description.

## Persistence

- Save each option through the app's existing preference layer, with default
  values and compatibility for old preference names.
- Applying a saved profile writes only the fields present in the profile; do
  not erase hidden child options.
- Keep a separate reset path that preserves credentials and saved profiles.
- Test pure option rules on the JVM. Check the resulting preferences on the
  device with `run-as` and restore the state afterward.
