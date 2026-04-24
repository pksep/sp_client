# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Smart Press ERP — Vue 3 + Vite client for a manufacturing ERP (production planning, warehouse, equipment, materials, shipments). UI strings and most comments are in Russian. Package manager is **Bun (≥ 1.2.4)**, not npm/yarn.

## Commands

```bash
bun install                # install deps
bun run start:dev          # vite dev server on http://localhost:8080
bun run build              # static build → ./build
bun run lint               # eslint --fix across src (.js/.ts/.vue)
bun run prettier           # prettier -w across src
```

There is no test runner wired up (`cypress` is installed but no `test` script exists — do not claim tests "pass"). `vue-tsc` is installed but not invoked by any script; type errors surface only in the editor / during `vite build`.

**Standalone binary** (`bun build --compile ./server.ts` + static `build/`): `build:server`, `build:server:win`, `build:server:rpi`, and `package:{win,rpi,mac,linux}` produce zips in `dist/`. The binary expects `build/` to sit next to it on disk — do not restructure that output.

**Deployment / release**:
- `makefile`'s `deploy` target is destructive: it runs `git reset --hard origin/$BRANCH` before building. Do not invoke it casually from an interactive session.
- `.releaserc` drives semantic-release on `main` via GitHub Actions (`.github/workflows/release.yml`) — it edits `package.json` / `CHANGELOG.md` and tags. Don't hand-edit the version field.

**Git hooks (lefthook)**:
- Pre-commit on `main` or `canary` fails with "Protected branch" — always branch before committing.
- Pre-push runs `bun run lint`.

## Architecture

### Entry & bootstrap (`src/main.ts`)
Registers Pinia, `vue-router`, `vue-i18n`, `@pksep/yui` (internal UI kit), and globally registers these component names: `Loader`, `Search`, `MiniLoader`, `QuickFilter`, `MiniNavigation`, `Multiselect`, `Pagination`. Treat those as ambient — they don't need imports in `.vue` files. A global `errorHandler` calls `showMessage(...)` for server errors (detected via `@pksep/reqi`'s `isServerError`); unhandled exceptions in components flow through it.

`App.vue` gates the whole app on `useAuthStore().getAuth` — anything not logged in renders `Authorization`, nothing else mounts.

### Path alias
`@` → `./src` (configured in both `vite.config.mjs` and `tsconfig.json`). Always import with `@/...`; relative `../../..` imports are rare and discouraged.

### Env vars
All runtime config comes from `VITE_*` vars (see `.example.env`), **baked at build time**. Changing `.env` requires a rebuild. `src/utils/path.ts` chooses between `VITE_PATH_TO_SERVER` and the current hostname based on `VITE_IS_SERVER` + `import.meta.env.PROD` — when `VITE_IS_SERVER=true` in prod the app talks to its own hostname (standalone-binary mode).

### HTTP layer
Two parallel clients, both attach a `user-id` header pulled from `localStorage.auth`:
- `src/utils/req.ts` — hand-rolled `fetch` wrapper (`Req` / `Reqi`). Handles `Content-Encoding: lz-string` via `@pksep/zod-shared`'s `decompressJson`, branches on Content-Type to return json/blob/formData/text, and pushes each in-flight promise onto `window.REQUEST_STATE` — a `watchRequest` DOM event fires when the queue drains. `src/workers/index.ts` listens for that event and re-runs DOM passes (copy-to-clipboard wiring, red-text for negative numbers in `<td>`). If you add background fetches, be aware they will trigger those DOM passes.
- `src/utils/api/server-api.ts` — `@pksep/reqi` instance pointed at `${PATH_TO_SERVER}api`. Most newer code (stores, `src/api/*.ts`) uses this one.

On 401 / `Unauthorized`, `Req` clears `localStorage.auth` and `roleAssets`; the router guard redirects to `/` on the next navigation.

### State (Pinia)
`src/stores/` has ~44 domain stores (`auth`, `product`, `production-task`, `sclad`, `equipment`, …). Cross-domain types live in `src/stores/interfaces/` and DTOs in `src/stores/dto/`. Auth state is seeded from and written back to `localStorage.auth` — do not try to make it "pure".

Realtime: `src/stores/socket.ts` (socket.io) and `src/stores/sse-notifications.ts` (SSE via `ReqSse` in `utils/req.ts`). The router sets up per-route SSE listeners through `src/router/modules/sse.ts` (`RouterSseEvents`) — subscribing/unsubscribing is driven off the current path in `beforeEach` / `afterEach`.

### Routing (`src/router/`)
`routes.ts` imports per-domain route trees from `src/router/routes/<domain>/` (production, sclad, issueshipment, inventary, base-product, equipment, instrument, material, settings, profile) and composes them. `src/router/utils/getMultyRoute` wraps route groups reused in multiple places (`task-by-toperation`, `operation-metall`, `operation-assemble`). Routes use `meta.title` for `<title>` and breadcrumbs (breadcrumbs are computed in `App.vue` from `route.matched`).

Guards:
- `src/router/modules/auth.ts` — reads `localStorage.auth`; on failure stashes `redirectUrl` in `sessionStorage` and returns `/`.
- The top-level guard in `src/router/index.ts` also handles an external-redirect flow: if `to.query.redirect` is present and the user has a token, it does a full-page redirect to `redirect?token=<token>` and cancels navigation.

### UI layer
- `src/UI/` — shared primitives + layout bits (tables, filters, modals, pagination). `src/layouts/BaseModal.vue` + `src/layouts/Creator.vue` are the reusable modal/creator scaffolds.
- `src/components/<Domain>/` — domain components grouped to mirror views.
- `src/views/<Domain>/` — routed pages.
- `src/extensions/use-*.ts` — composables (modals, pagination, filters, selection, feature flags, calendar, etc.). Reach for these before writing new composition-API helpers.
- Tags prefixed `chat-` are declared as custom elements in `vite.config.mjs` and will not be treated as Vue components.

### Vendored / external UI
`@pksep/yui` provides `Y*` components (`YBreadCrumbs`, etc.) and global styles (`@pksep/yui/styles`). `@pksep/reqi` is the HTTP client. `@pksep/zod-shared` provides shared schemas + `decompressJson`. These are first-party packages published from sibling repos — if something is missing there, prefer adding a local wrapper over forking.

### i18n
`src/langs/config.js` with `ru.js` / `en.js`. `$tt` (from `src/utils/translate.ts`) is registered as a global property for a lightweight translate helper separate from `vue-i18n`'s `$t`.

## Style & tooling

- ESLint + Prettier via `eslint-plugin-prettier`. Prettier config: single quotes, no trailing commas, 2-space indent, semicolons, `arrowParens: 'avoid'`, `printWidth: 80`. `vue/attributes-order` is alphabetical — lint will reorder attributes on save if configured.
- `tsconfig.json` has `strict: false` and `allowJs: true` — existing code mixes `.js` and `.ts` freely; do not enable strict mode opportunistically.
- `vue/multi-word-component-names` is off, `vue/component-definition-name-casing` is PascalCase. `@typescript-eslint/no-explicit-any` and `ban-ts-comment` are disabled — `// @ts-ignore` is common and acceptable where it's already the pattern.
