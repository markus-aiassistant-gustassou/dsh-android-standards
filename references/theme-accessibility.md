# Theme and accessibility

## Colours and system bars

- Keep light and dark colours in colour resources and theme attributes. Use
  explicit black and white only where a system bar or icon needs them, and
  describe why in a comment.
- Support system, light, and dark theme modes. Apply the theme before building
  views and repeat system bar setup in `onResume`, because some
  manufacturers reset the navigation bar colour when an activity resumes.
- Use edge-to-edge layouts with window insets. Apply system bar and display
  cutout insets on secondary screens as padding; keep the main screen's inset
  listener in one place. Account for the IME separately.
- Do not set `min-width` or `min-height` on injected page controls that
  would shrink an existing touch target. Keep 48 dp native targets and the
  existing CSS sizes for page controls.

## Text and labels

- Give every icon-only button a localized accessible name. The name must match
  the visible tooltip or label when one is shown.
- Put labels above fields, helper and error text below the field, and keep
  controls readable in all four languages.
- Preserve the user's text size setting and the app's normal and large text
  modes. Avoid fixed widths that clip translated labels.
- The content description of a switch or checkbox-dependent row belongs to the
  control, not repeated in a separate decorative view.

## Device checks

Verify light and dark mode on a real development device and ask the owner to
confirm on their own phone when the change is visual. Check the status bar, the
navigation bar, the display cutout area, and keyboard resizing.
