---
name: Arabic RTL React apps
description: Key setup steps for Arabic-first RTL React + Vite apps in this monorepo
---

# Arabic RTL React App Setup

## Rules

1. Set `<html lang="ar" dir="rtl">` in `index.html`
2. Google Fonts `@import url(...)` MUST be the absolute first line of `index.css` — before `@import "tailwindcss"` and everything else. PostCSS fails silently if it appears after other rules.
3. Use Cairo or Tajawal font (both support Arabic well)
4. Tailwind `rtl:` variants can be used for RTL-specific overrides
5. All UI strings (buttons, labels, errors, toasts, nav) must be in Arabic

**Why:** PostCSS processes CSS @import in order; if a Google Fonts URL import appears after other rules, it silently fails to load — the font never downloads and the app falls back to a system font with no error.

**How to apply:** When creating or editing index.css for an Arabic app, check that the @import url(...) line is literally line 1 of the file before committing.
