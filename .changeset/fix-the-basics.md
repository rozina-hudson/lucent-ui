---
"lucent-ui": minor
---

- MCP server: serve all 59 components instead of 27, including `DataTable`, `Tabs`, `PageLayout`, and `Toast`.
- MCP server: take required flags, enum values, and exact types from the component source, and match each word of a search query.
- Ship `lucent-ui/styles`, which was documented but missing from the package.
- Mark the bundle `'use client'` so it can be imported from React Server Components.
- Fix usage examples that did not compile, and correct manifests that listed missing or outdated props.
- Update `@modelcontextprotocol/sdk` and other server dependencies to patched versions.
