# CyberPath Test Report

## 1. Automated Quality Gates

- **Lint (`npm run lint`):** Passed with 0 errors and 0 warnings.
- **Tests (`npm test` / Vitest):** Passed 21/21 test files (444/444 tests), covering navigation/shell, discovery quiz flow, roadmap views, plan building and export logic, state reducer, storage schema/migration/adapter, selectors, recommendations, and theme.
- **Production Build (`npm run build`):** Passed with 17/17 routes compiled and generated via Next.js (Turbopack).

## 2. Manual Browser & Edge-Case Checks

- **Routes & Role Pages:** Verified `/cyberpath`, `/cyberpath/discover`, `/cyberpath/explore`, `/cyberpath/plan`, and role pages such as `/cyberpath/roadmap/soc` and `/cyberpath/roadmap/cti`; confirmed `/cyberpath/roadmap` without a `[role]` segment returns `404`.
- **Persistence (`localStorage`):** Verified quiz choices, selected role, completed topics, weekly study hours, and budget settings stay intact across reloads (`F5`) and update `/cyberpath/plan`.
- **UI & Export Polish:** Verified hover pointer (`cursor-pointer`) and print/PDF flow on the "Print or save as PDF" button in `src/components/plan/ExportControls.tsx`, as well as reset confirmation behavior.
- **Responsive Viewports:** Checked layout and navigation across mobile (`360px`) and desktop widths.

## 3. Notes & Limitations

- **Dependencies:** Install via `npm install --legacy-peer-deps` due to peer version differences involving `@types/node` and `vitest` / `vite`.
- **Dev Overlay Notice:** During local development on `/cyberpath/roadmap/[role]`, Next.js may show a dev-time `Insights` note regarding URL/route params outside `Suspense`; production build (`17/17` routes) succeeds cleanly.
- **Local-Only Storage:** All learner data and preferences live in browser `localStorage` with no backend server or cloud sync.
-