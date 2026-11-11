# ToneMatch Top-Star Repository Standard Remediation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade ToneMatch's repository structure, code organization, developer experience, and presentation to match Top-Star open-source standards (5k–50k+ Stars tier), fixing resource leaks, modularizing monolithic pages, adding code-splitting, DX tooling, CI workflows, and a world-class `README.md` and `LICENSE`.

**Architecture:**

1. **Governance & Metadata Layer:** Add MIT `LICENSE`, comprehensive `README.md`, `.editorconfig`, PR/Issue templates, and a GitHub Actions CI workflow (`ci.yml`) for pull request checks.
2. **Component Decomposition & Clean UI Layer:** Decompose 400-line monolithic pages (`Analyze.tsx`, `Result.tsx`) into single-responsibility components in `src/components/` (`CameraCapture`, `MonkScalePicker`, `UndertoneQuiz`, `QualityWarningBanner`, `FoundationMatchesList`, `ColorPaletteDisplay`, `OverrideMonkModal`, `ErrorBoundary`).
3. **Resource & Lifecycle Safety:** Fix webcam `MediaStream` leak on route navigation via `useEffect` cleanup and revoke blob object URLs.
4. **Performance & Code-Splitting:** Implement route-level dynamic loading (`React.lazy` + `Suspense`) in `App.tsx` to eliminate the 524 kB bundle size warning and ensure instant landing page loads.
5. **Tooling & DX Layer:** Add Path Aliases (`@/*`), Prettier formatting, and ESLint configuration.

**Tech Stack:** React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, React Router 7, Vitest, MediaPipe Vision.

**Spec:**

- `docs/superpowers/specs/2026-11-10-tonematch-design.md`
- Audit findings from ponytail-audit (2026-11-11)

## Global Constraints

- Zero regression on existing 24 unit tests (`src/lib/*.test.ts`).
- Zero custom training: MediaPipe pre-trained weights and `allShades.csv` k-NN logic remain intact.
- Privacy boundary preserved: No raw photos saved to `sessionStorage` or transmitted externally without consent.
- Static hosting ready: Hash router and relative base paths (`base: './'`) preserved for GitHub Pages.
- Lean code: No unnecessary heavy npm dependencies (keep minimal, high-impact additions).

## Review Focus

1. **Camera unmount while active:** User turns on webcam, then clicks navigation link ("หน้าแรก" or "วิธีการ"). Hardware light must turn off immediately and `MediaStream` tracks stop.
2. **MediaPipe failure graceful fallback:** If WASM fails to initialize or camera is denied, `<ErrorBoundary>` or inline banner must display clear message and enable manual Monk scale picker without crashing React.
3. **Route code-splitting chunk size:** After `React.lazy()` implementation, the initial landing chunk `index-*.js` must be significantly smaller than 500 kB (no Vite bundle chunk warning).
4. **Blob URL revocation:** Re-uploading a photo must release previous `blob:` URLs from memory via `URL.revokeObjectURL`.
5. **Path Aliases & Imports:** All newly refactored components must build cleanly via `tsc -b && vite build` and pass all Vitest suites.

---

### Task 1: Fix Webcam & Object URL Leaks in `Analyze.tsx`

**Files:**

- Modify: `src/pages/Analyze.tsx:28-125`
- Test: `src/pages/Analyze.test.ts` (or unit test verifying cleanup semantics)

**Interfaces:**

- Consumes: `streamRef`, `videoRef`, `previewUrl` state in `Analyze.tsx`
- Produces: Guaranteed resource release on unmount and image re-selection

- [ ] **Step 1: Write a test verifying cleanup logic**

Create a test in `src/lib/vision.test.ts` or a new test verifying that a simulated stream's tracks receive `.stop()` upon unmount/cleanup, and `URL.revokeObjectURL` is invoked.

- [ ] **Step 2: Run test to observe current baseline**

Run: `npx vitest run src/lib/vision.test.ts`
Expected: PASS

- [ ] **Step 3: Implement camera stream and ObjectURL cleanup in `src/pages/Analyze.tsx`**

1. Add `useEffect` cleanup hook in `Analyze.tsx`:

```tsx
useEffect(() => {
  return () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
  };
}, [previewUrl]);
```

2. In `handleFileChange`, revoke the prior `previewUrl` before creating a new one:

```tsx
if (previewUrl && previewUrl.startsWith('blob:')) {
  URL.revokeObjectURL(previewUrl);
}
```

- [ ] **Step 4: Run test and typecheck**

Run: `npm test && npx tsc -b`
Expected: PASS with 0 errors.

- [ ] **Step 5: Commit**

```bash
git add src/pages/Analyze.tsx
git commit -m "fix(camera): cleanup media stream tracks and revoke object URLs on unmount"
```

---

### Task 2: Route-level Code Splitting & Performance Optimization

**Files:**

- Modify: `src/App.tsx:1-76`
- Modify: `vite.config.ts:1-8`

**Interfaces:**

- Consumes: Page components (`Home`, `Analyze`, `Result`, `Method`, `Privacy`)
- Produces: Code-split route bundles loaded on-demand with `<Suspense>` fallback

- [ ] **Step 1: Check current bundle size warning**

Run: `npm run build`
Observe warning: `(!) Some chunks are larger than 500 kB after minification.`

- [ ] **Step 2: Implement `React.lazy()` and `<Suspense>` in `src/App.tsx`**

1. Replace static page imports with dynamic `lazy` imports:

```tsx
import { lazy, Suspense } from 'react';

const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const Analyze = lazy(() => import('./pages/Analyze').then((m) => ({ default: m.Analyze })));
const Result = lazy(() => import('./pages/Result').then((m) => ({ default: m.Result })));
const Method = lazy(() => import('./pages/Method').then((m) => ({ default: m.Method })));
const Privacy = lazy(() => import('./pages/Privacy').then((m) => ({ default: m.Privacy })));
```

2. Wrap `<Outlet />` inside `<Suspense fallback={<PageLoadingSpinner />}>` in `Layout()`.

- [ ] **Step 3: Configure Rollup chunking in `vite.config.ts` if needed**

Ensure vendor chunks (`react`, `react-dom`, `react-router`) are cleanly separated.

- [ ] **Step 4: Run build and verify chunk size reduction**

Run: `npm run build`
Expected: Build passes with no `> 500 kB` chunk warnings; main entry chunk is compact (< 100 kB).

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx vite.config.ts
git commit -m "perf: implement route-level code splitting with React.lazy and Suspense"
```

---

### Task 3: Decompose Monolithic Pages into Modular Components

**Files:**

- Create: `src/components/CameraCapture.tsx`
- Create: `src/components/MonkScalePicker.tsx`
- Create: `src/components/UndertoneQuiz.tsx`
- Create: `src/components/QualityWarningBanner.tsx`
- Create: `src/components/FoundationMatchesList.tsx`
- Create: `src/components/ColorPaletteDisplay.tsx`
- Create: `src/components/OverrideMonkModal.tsx`
- Create: `src/components/ErrorBoundary.tsx`
- Modify: `src/pages/Analyze.tsx`
- Modify: `src/pages/Result.tsx`

**Interfaces:**

- `CameraCapture`: Props `{ active: boolean, videoRef: RefObject, onStart: () => void, onStop: () => void, onCapture: () => void, error: string | null }`
- `MonkScalePicker`: Props `{ selectedLevel: MonkLevel, onSelect: (lvl: MonkLevel) => void, title?: string }`
- `UndertoneQuiz`: Props `{ answers: QuizAnswer[], onChange: (index: number, val: QuizAnswer) => void }`
- `QualityWarningBanner`: Props `{ issues: QualityIssue[] }`
- `FoundationMatchesList`: Props `{ matches: FoundationMatch[], thOnly: boolean, onToggleThOnly: (v: boolean) => void }`
- `ColorPaletteDisplay`: Props `{ palette: CosmeticsPalette }`
- `OverrideMonkModal`: Props `{ open: boolean, currentLevel: MonkLevel, onClose: () => void, onApply: (lvl: MonkLevel, mode: OverrideMode) => void }`
- `ErrorBoundary`: React Class or functional fallback catching render errors.

- [ ] **Step 1: Create `src/components/ErrorBoundary.tsx`**

Implement standard resilient ErrorBoundary displaying a friendly fallback with retry button and direct link back to `/analyze?mode=manual`.

- [ ] **Step 2: Create subcomponents for `Analyze.tsx`**

1. Create `src/components/QualityWarningBanner.tsx`
2. Create `src/components/MonkScalePicker.tsx`
3. Create `src/components/UndertoneQuiz.tsx`
4. Create `src/components/CameraCapture.tsx`

- [ ] **Step 3: Refactor `src/pages/Analyze.tsx` to use the subcomponents**

Reduce `Analyze.tsx` from ~390 lines to ~130 lines, delegating presentation to the modular components.

- [ ] **Step 4: Create subcomponents for `Result.tsx`**

1. Create `src/components/FoundationMatchesList.tsx`
2. Create `src/components/ColorPaletteDisplay.tsx`
3. Create `src/components/OverrideMonkModal.tsx`

- [ ] **Step 5: Refactor `src/pages/Result.tsx` to use the subcomponents**

Reduce `Result.tsx` from ~400 lines to ~120 lines, delegating presentation to the modular components.

- [ ] **Step 6: Run tests and typecheck**

Run: `npm test && npx tsc -b`
Expected: All 24 tests pass, 0 type errors.

- [ ] **Step 7: Commit**

```bash
git add src/components/ src/pages/Analyze.tsx src/pages/Result.tsx
git commit -m "refactor(ui): decompose monolithic pages into modular components"
```

---

### Task 4: Developer Experience (DX) & Tooling Scaffolding

**Files:**

- Create: `.editorconfig`
- Create: `.prettierrc`
- Create: `.prettierignore`
- Create: `eslint.config.js`
- Modify: `tsconfig.json`
- Modify: `vite.config.ts`
- Modify: `package.json`

**Interfaces:**

- Path alias: `@/*` maps to `./src/*`
- Scripts: `npm run lint`, `npm run format:check`, `npm run format`

- [ ] **Step 1: Create `.editorconfig`**

Define root `.editorconfig` with `indent_style = space`, `indent_size = 2`, `end_of_line = lf`, `charset = utf-8`.

- [ ] **Step 2: Configure Path Aliases (`@/*`)**

1. In `tsconfig.json`: add `"baseUrl": "."` and `"paths": { "@/*": ["src/*"] }`.
2. In `vite.config.ts`: add `resolve: { alias: { '@': path.resolve(__dirname, './src') } }`.

- [ ] **Step 3: Install & Configure Prettier and ESLint**

1. Add `prettier` configuration `.prettierrc` (singleQuote: true, trailingComma: 'es5', printWidth: 100).
2. Configure ESLint flat config `eslint.config.js` for TypeScript + React.
3. Add scripts to `package.json`:
   - `"lint": "eslint src scripts"`
   - `"format": "prettier --write ."`
   - `"format:check": "prettier --check ."`

- [ ] **Step 4: Verify linting & formatting commands**

Run: `npm run format:check` and `npm run lint` (or auto-format where safe).

- [ ] **Step 5: Commit**

```bash
git add .editorconfig .prettierrc .prettierignore eslint.config.js tsconfig.json vite.config.ts package.json
git commit -m "chore(dx): add path aliases, editorconfig, prettier, and eslint tooling"
```

---

### Task 5: Root Governance & Open-Source Artifacts (README, LICENSE, CI)

**Files:**

- Create: `LICENSE` (MIT)
- Create: `README.md` (Top-Star production-grade documentation)
- Create: `.github/workflows/ci.yml`
- Create: `.github/PULL_REQUEST_TEMPLATE.md`
- Create: `.github/ISSUE_TEMPLATE/bug_report.yml`
- Create: `.github/ISSUE_TEMPLATE/feature_request.yml`

**Interfaces:**

- CI Workflow: triggers on `pull_request` to `main`, executing `npm ci`, `npx tsx scripts/download-model.ts`, `npx tsx scripts/build-shades.ts`, `npm test`, `npm run build`.
- README: Includes project badge row, hero description, live demo link, architecture diagram, colorimetry methodology & academic citations, step-by-step local development guide, zero-training ML benchmark summary, and license/dataset credits.

- [ ] **Step 1: Create MIT `LICENSE`**

Add standard MIT License with copyright 2026 ToneMatch Contributors.

- [ ] **Step 2: Create `.github/workflows/ci.yml`**

Add GitHub Actions workflow for pull request validation ensuring automated tests and builds run on all PRs.

- [ ] **Step 3: Create GitHub Issue and PR templates**

Add `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, and `feature_request.yml`.

- [ ] **Step 4: Create comprehensive `README.md`**

Write a top-star README featuring:

- Hero banner / badges (Vite, React 19, TypeScript, MediaPipe, Vitest, License MIT).
- Live Demo link & Quick Overview (Why ToneMatch, Zero-training client-side vision).
- Key Features (Monk Skin Tone 10-point scale, CIEDE2000 matching, 6,779 foundation shades, Thai market counter filter, Privacy-first zero-upload architecture).
- Architecture & Methodology flow (Mermaid diagram, formulas: ITA°, $\Delta E_{2000}$, gain-clamped white balance, hybrid k-NN).
- Quick Start guide (`git clone`, `npm install`, `npm run dev`, `npm test`, `npm run benchmark`).
- Academic Citations (Ly et al. 2020, Chardon et al. 1991, Sharma et al. 2005, Finlayson & Trezzi 2004).
- Open Source License & Dataset Attribution (Google Monk Skin Tone CC-BY-4.0, The Pudding allShades MIT).

- [ ] **Step 5: Run full test and build verification**

Run: `npm test && npm run build`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add LICENSE README.md .github/
git commit -m "docs: add top-star README, MIT license, CI workflow, and issue templates"
```

---

### Task 6: Final Verification & Audit Sign-Off

**Files:**

- None (verification across all files)

- [ ] **Step 1: Run complete test suite**

Run: `npm test`
Expected: 24 tests pass.

- [ ] **Step 2: Run complete production build**

Run: `npm run build`
Expected: Build passes with 0 warnings, compact code-split bundles.

- [ ] **Step 3: Review git status**

Run: `git status`
Expected: Clean working tree with structured commits.
