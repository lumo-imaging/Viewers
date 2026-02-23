# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
yarn install

# Development (webpack, port 3000)
yarn dev

# Development with faster builds (rsbuild/rspack)
yarn dev:fast

# Production build
yarn build

# Unit tests (Jest, all packages)
yarn test:unit

# Run a specific unit test file
npx jest --testPathPattern="<filename>"

# E2E tests (Playwright) - requires dev server on port 3335
yarn test:e2e:ci                    # headless
yarn test:e2e:ui                    # with interactive UI
yarn test:e2e:headed                # with visible browser

# Run a specific E2E test
TEST_ENV=true npx playwright test tests/Length.spec.ts

# Start dev server configured for E2E tests (port 3335)
cross-env APP_CONFIG=config/e2e.js COVERAGE=true OHIF_PORT=3335 yarn start

# Dev against local Orthanc DICOM server
yarn dev:orthanc

# Lint-staged runs automatically on pre-commit via husky
```

## Architecture

This is the **OHIF Medical Imaging Viewer** — a React PWA monorepo for viewing DICOM medical images. It's built on a three-layer extensibility model: **Platform → Extensions → Modes**.

### Monorepo Structure

Managed with Lerna + Yarn Workspaces. Packages are in:
- `platform/*` — core platform packages
- `extensions/*` — feature extensions
- `modes/*` — workflow modes (compose extensions into UIs)
- `addOns/externals/*` — optional external add-ons

### Platform Packages

| Package | npm name | Purpose |
|---|---|---|
| `platform/core` | `@ohif/core` | Business logic: services, extension manager, commands, types |
| `platform/app` | `@ohif/app` | App entry point, routing, service/extension bootstrap |
| `platform/ui` | `@ohif/ui` | Legacy React component library |
| `platform/ui-next` | `@ohif/ui-next` | New component library (Tailwind-based, shadcn-style) |
| `platform/i18n` | `@ohif/i18n` | i18next internationalization |
| `platform/cli` | `@ohif/cli` | CLI tool for scaffolding extensions/modes |

### Extension System

Extensions (`extensions/*/src/index.tsx`) export module factories for the `ExtensionManager`. Module types (`platform/core/src/extensions/MODULE_TYPES.js`):

- `commandsModule` — named commands that can be triggered by toolbar/hotkeys
- `panelModule` — side panel components
- `viewportModule` — viewport rendering components
- `sopClassHandlerModule` — maps DICOM SOP classes to display sets
- `toolbarModule` — toolbar button definitions
- `hangingProtocolModule` — layout/display rules for study presentation
- `layoutTemplateModule` — overall UI layout templates
- `customizationModule` — runtime customization points
- `dataSourcesModule` — data source adapters (DICOMweb, local, etc.)

Key extensions:
- `extensions/cornerstone` — 2D/3D image rendering via Cornerstone3D, all annotation tools
- `extensions/default` — base layout, DICOMweb data source, worklist
- `extensions/measurement-tracking` — longitudinal measurement tracking
- `extensions/cornerstone-dicom-seg` — segmentation overlays
- `extensions/cornerstone-dicom-sr` — structured reports
- `extensions/cornerstone-dicom-rt` — RT structure sets
- `extensions/dicom-pdf`, `extensions/dicom-video` — PDF and video display

### Mode System

Modes (`modes/*/src/index.ts`) define a complete clinical workflow by declaring which extensions they depend on and composing toolbar buttons, hanging protocols, and panels. The Mode route (`platform/app/src/routes/Mode/Mode.tsx`) bootstraps the selected mode when navigating to a study viewer URL.

### Core Services

Registered in `platform/app/src/appInit.js`, accessed via `servicesManager.services.*`:

- `DisplaySetService` — manages display sets (groupings of DICOM instances)
- `ViewportGridService` — manages the viewport grid layout
- `HangingProtocolService` — applies hanging protocols to arrange viewports
- `MeasurementService` — CRUD for annotations/measurements across tools
- `ToolbarService` — manages toolbar state
- `CustomizationService` — runtime UI customization
- `UINotificationService`, `UIModalService`, `UIDialogService` — UI feedback
- `CineService` — cine playback
- `HotkeysManager` + `CommandsManager` — keyboard shortcuts and named commands

### Bootstrap Flow

`App.tsx` → `appInit.js` → registers all services → registers extensions via `ExtensionManager` → `createRoutes()` builds React Router routes from modes → `ModeRoute` component initializes mode context when a study is opened.

### Configuration

Runtime config is loaded from `platform/app/public/config/`. The active config file is set via `APP_CONFIG` env var (defaults to `config/default.js`). Config is exposed as `window.config` at runtime.

Relevant configs: `default.js`, `e2e.js` (testing), `docker-nginx-orthanc.js`, `local_orthanc.js`.

### Build

- **Webpack** (`platform/app/.webpack/webpack.pwa.js`) — standard build, used by `yarn dev` and `yarn build`
- **rsbuild** (`rsbuild.config.ts` at repo root) — experimental faster builds, used by `yarn dev:fast`

### Testing

- **Unit tests**: Jest, configured in `jest.config.js` (root) and `jest.config.base.js`. Tests live in `src/**/*.test.{js,ts}` within each package.
- **E2E tests**: Playwright, configured in `playwright.config.ts`. Test specs live in `tests/*.spec.ts`. Expect the app at `http://localhost:3335` using the `e2e.js` config.

### TypeScript Path Aliases

Defined in `tsconfig.json`. Key aliases used throughout the codebase:
- `@ohif/core` → `platform/core/src`
- `@ohif/ui-next` → `platform/ui-next/src`
- `@ohif/extension-cornerstone` → `extensions/cornerstone/src`
- `@state` → `platform/app/src/state`

## Progressive Loading & Image Retrieval
OHIF v3 uses Cornerstone3D's progressive loading.
- **Config**: `platform/app/public/config/default.js` -> `dataSources.configuration.retrieveConfiguration`.
- **Logic**: `extensions/cornerstone/src/initCornerstoneDICOMImageLoader.js`.
- **Metadata**: `cornerstone.utilities.imageRetrieveMetadataProvider` manages what resolution/stage is used for each ImageID.

### Implementing "On-Request" High Res
1. **Low-Res First**: Set `decodeLevel > 0` in the default config stages.
2. **The Trigger**: Create a command in `extensions/cornerstone/src/commandsModule.ts`.
3. **Manual Re-decoding**: Use `viewport.render()` after updating the `imageRetrieveMetadataProvider` for the active `imageIds`.

## UI & Toolbars
- **New Button**: Add to `extensions/cornerstone/src/getToolbarModule.js`.
- **Button Definition**:
  ```javascript
  {
    id: 'loadHighRes',
    props: {
      icon: 'magnify',
      label: 'Load High-Res',
      commands: 'loadHighRes',
    },
  }
