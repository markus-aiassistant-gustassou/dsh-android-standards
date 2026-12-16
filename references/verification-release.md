# Verification and release

## Before device testing

Run the project's unit tests, lint, and a debug build. A typical Gradle command
for one Android application module is:

```bash
./gradlew --no-daemon :app:testDebugUnitTest :app:lintDebug :app:assembleDebug
```

Keep pure rules, resources, and script checks in JVM tests under
`app/src/test/java`. Run the localization helper before build and after any
copy change. Lint must not add new errors; record any accepted warnings.

## On the device

1. Install the debug APK with `adb install -r` on a known test device. Keep
   the user's own phone separate from the development phone.
2. For a visual or localized change, switch the system language or the Android
   per-app language and open every affected screen. Check wrapping, cut-off
   text, dialogs, notifications, and injected labels.
3. For settings or interaction changes, test light and dark mode and the left
   and right sidebar positions. Verify the back button and motion settings if
   the change touches them.
4. For WebView changes, attach the WebView DevTools through `adb forward`,
   inspect computed styles or markers, then remove the forward.
5. Restore the device's locale, app preferences, and any temporary tunnels.
   Confirm the restored state before saying the task is done.
6. Ask the owner to confirm visual or touch behavior on their personal device
   when you only tested on the development phone.

## Privacy scan and publishing

- Run the local privacy scan with its documented command before every push to
  a public repository. It must return zero findings. Do not bypass it.
- Stage only the intended files. Never commit secrets, tokens, private
  identifiers, internal IPs, or generated exports.
- Bump the version in the app's build file; update the changelog, README, and
  device checklist for user-visible changes. Update the project's private
  maintenance skill with durable lessons.
- Commit on the intended branch, push to the configured account, and compare
  the local commit hash with the remote branch hash before declaring success.
- Create the release with its APK asset and release notes, then fetch the
  public APK URL and verify HTTP 200, byte count, SHA-256, and the installed
  version on the device. Send the direct APK link to the owner.

## Documentation of local state

Keep environment facts in the project's own maintenance skill, not in the
public standards skill. Never place paths to the user's machine, device
serials, private hostnames, or credentials in a published skill.
