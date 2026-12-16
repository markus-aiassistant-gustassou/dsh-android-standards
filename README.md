# DSH Android standards

A skill for DeepSeek Harness agents that work on native Android apps. It
adapts DSH plugin quality rules to Android resources, native controls, themes,
WebView shells, and device verification.

## Contents

- `SKILL.md`: rules at a glance, reading map, and completion checklist
- `references/i18n.md`: four locale resources, raw files, injected scripts, and layout checks
- `references/settings-controls.md`: native settings patterns and persistence
- `references/theme-accessibility.md`: theme resources, system bars, insets, labels, and touch targets
- `references/webview-shell.md`: injected scripts and bridge rules
- `references/verification-release.md`: build, device checks, privacy scan, and release
- `scripts/check-android-locales.mjs`: deterministic locale parity checker
- `test/check-android-locales.test.mjs`: tests for the checker

## Install

Keep this checkout in a stable local directory and link it into the skill root:

```bash
ln -s <checkout> ~/.dsh/skills/dsh-android-standards
```

The runtime discovers the skill without a restart. The skill was inspired by
the public `dsh-plugin-standards` collection and by best-practice skills from
the DSH market: `dsh-impeccable-skill`, `dsh-qt-i18n-layout-guard`,
`brooks-lint`, `commercial-ui-ux-codex-skill`, `dsh-taste-skill`, and the
Alibaba Java guidelines plugin from `ai-plugins`.

## Check the locale helper

```bash
node --test test/check-android-locales.test.mjs
```

Run the helper against an Android resource directory:

```bash
node scripts/check-android-locales.mjs --res path/to/app/src/main/res
```
