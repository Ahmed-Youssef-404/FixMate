---
name: bcryptjs catalog entry
description: bcryptjs is not in the pnpm workspace catalog — must use direct version
---

# bcryptjs Not in Workspace Catalog

## Rule

When adding bcryptjs to any workspace package, do NOT use `"catalog:"`. Use the direct version: `"^3.0.3"`.

The `pnpm-workspace.yaml` catalog does not have a bcryptjs entry (verified June 2025). Using `"catalog:"` causes `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC` and fails `pnpm install`.

**Why:** The catalog is opt-in; only packages explicitly listed in `pnpm-workspace.yaml` under `catalog:` can use the `"catalog:"` specifier.

**How to apply:** Check `pnpm-workspace.yaml` catalog section before using `"catalog:"` for any new dependency. If not listed, use the direct semver version.
