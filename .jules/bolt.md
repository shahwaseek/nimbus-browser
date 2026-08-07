# Bolt's Journal - Critical Learnings

## 2025-08-07 - Electron vs. Standard Node Native Addon ABI Mismatch
**Learning:** In hybrid Electron-Vite-Vitest codebases, native addons (such as `better-sqlite3`) built during the Electron packaging process (`@electron/rebuild`) target Electron's internal Node ABI version (e.g., NODE_MODULE_VERSION 132). This causes Vitest unit tests running in the host standard Node environment (e.g., NODE_MODULE_VERSION 127) to fail with self-registration/binding load errors.
**Action:** To successfully run host-level tests, the native addon must be temporarily rebuilt with standard Node via `node-gyp rebuild --release` or `pnpm run build-release` inside the corresponding `.pnpm` package folder, followed by normal test execution. After testing, run `pnpm run build` to restore the Electron-rebuilt binary.
