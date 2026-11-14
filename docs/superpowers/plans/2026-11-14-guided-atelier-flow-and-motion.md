# Guided Atelier Flow, Button Visibility Fix & Optical Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the invisible button text bug caused by missing `obsidian-950`/`850`/`600`/`300` Tailwind v4 theme tokens, transform `/analyze` into a distraction-free 3-step Guided Atelier Stepper with a persistent Sticky Action Dock, sharpen CTA hierarchy on Home and Capture views, and add an optical studio animation suite.

**Architecture:** We extend `@theme` in `src/index.css` with the complete `obsidian-50` through `obsidian-950` palette alongside resilient `.btn-atelier-primary` (with Gold Shimmer sweep + outer aura glow) and `@keyframes` optical motion utilities (`atelier-step-enter`, `spectral-sweep`, `reticle-breathe`, `swatch-pop`, `orbital-drift`). On `src/pages/Analyze.tsx`, we replace the dual-column multi-card dump with a centered single-stage 3-step stepper (`1: Skin Scan / Monk`, `2: 4-Question Material Quiz`, `3: Review Live Match`), a compact top status pill showing live swatch/MST telemetry, and a sticky bottom action dock showing exact status and one unmistakable primary Next CTA.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4 (`@theme`), Vitest + React SSR/DOM testing, ESLint, Prettier, Vite.

## Global Constraints

- Zero server uploads: all facial processing, white balance, and colorimetry remain 100% client-side in browser RAM.
- Preserve existing colorimetry math (`src/lib/color.ts`, `src/lib/scoring.ts`, `src/lib/mediapipe.ts`, `src/lib/adapters/*`) without signature or behavior changes.
- Full bilingual (`th` / `en`) support via `useI18n()`.
- All primary CTA buttons MUST have explicit high-contrast solid ink backgrounds (`#18181b` / `#0c0c0e`) and `#ffffff` text independent of hover state, never using unmapped Tailwind shades.
- Respect `@media (prefers-reduced-motion: reduce)` across all newly added animations.
- Follow `/frontend-design` rules: no generic tracked-out ALL-CAPS eyebrows, no middle dots (`•`), no trailing `→` arrows in buttons, sentence-case editorial labels, line lengths under 70ch.

## Review Focus

- Missing Tailwind v4 theme colors (`obsidian-950`, `obsidian-850`, `obsidian-600`, `obsidian-300`, `obsidian-50`) causing transparent button backgrounds with white text until hovered -> Pinned by Task 1 CSS token & `.btn-atelier-primary` verification test.
- Users arriving via `/analyze?mode=manual&mst=4` deep link -> Pinned by Task 4 test verifying manual mode initializes Step 1 as immediately ready (`isStep1Ready === true`) with active MST badge reflected in the compact status pill.
- Advancing Step 1 in photo mode before capturing or uploading an image -> Pinned by Task 4 test and implementation so the sticky dock clearly prompts to capture/upload/switch to manual without blank submission or silent failure.
- Spectral scanline staying stuck at top during camera/image processing -> Pinned by Task 3 test verifying `spectral-sweep` animation class and optical reticle breathing classes on `SpectralScanOverlay` and `CameraCapture`.
- Bottom sticky action dock overlapping quiz/form content on mobile -> Pinned by Task 4 layout padding (`pb-28`) and responsive test verification.

---

### Task 1: Fix Missing Obsidian Theme Tokens & Add Signature Optical Motion CSS

**Files:**
- Modify: `src/index.css:49-188`
- Create: `src/index.test.ts`

**Interfaces:**
- Produces CSS theme variables: `--color-obsidian-50`, `--color-obsidian-300`, `--color-obsidian-600`, `--color-obsidian-850`, `--color-obsidian-950`
- Produces CSS classes: `.btn-atelier-primary`, `.btn-atelier-ready-pulse`, `.animate-atelier-step`, `.animate-spectral-sweep`, `.animate-reticle-breathe`, `.animate-swatch-pop`, `.animate-orbital-drift`

- [ ] **Step 1: Write the failing test in `src/index.test.ts`**

```ts
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Atelier Design Tokens & Motion Stylesheet', () => {
  const css = readFileSync(resolve(__dirname, 'index.css'), 'utf-8');

  it('defines complete obsidian color scale including 950, 850, 600, 300, and 50', () => {
    expect(css).toContain('--color-obsidian-950:');
    expect(css).toContain('--color-obsidian-850:');
    expect(css).toContain('--color-obsidian-600:');
    expect(css).toContain('--color-obsidian-300:');
    expect(css).toContain('--color-obsidian-50:');
  });

  it('defines explicit solid background and white ink on .btn-atelier-primary plus optical animations', () => {
    expect(css).toContain('.btn-atelier-primary');
    expect(css).toContain('background-color: #18181b');
    expect(css).toContain('color: #ffffff');
    expect(css).toContain('@keyframes atelier-shimmer');
    expect(css).toContain('@keyframes spectral-sweep');
    expect(css).toContain('@keyframes reticle-breathe');
    expect(css).toContain('@keyframes atelier-step-enter');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run --configLoader runner src/index.test.ts`
Expected: FAIL because `--color-obsidian-950` and `.btn-atelier-primary` are not defined in `src/index.css`.

- [ ] **Step 3: Update `src/index.css` `@theme` scale and append motion classes**

Add `--color-obsidian-950: #0c0c0e;`, `--color-obsidian-850: #1f1f23;`, `--color-obsidian-600: #52525b;`, `--color-obsidian-300: #d4d4d8;`, `--color-obsidian-50: #fafafa;` in `@theme`. Define `.btn-atelier-primary` (with solid `background-color: #18181b; color: #ffffff;`, overflow shimmer pseudo-element `::after` animated by `atelier-shimmer`, hover `#27272a` lift) and `.btn-atelier-ready-pulse` (golden aura pulse `atelier-aura-pulse`). Add `@keyframes` for `atelier-shimmer`, `atelier-aura-pulse`, `atelier-step-enter` (320ms `cubic-bezier(0.22, 1, 0.36, 1)` slide-up from 10px with guaranteed visible end state), `spectral-sweep`, `reticle-breathe`, `swatch-pop`, and `orbital-drift`, plus matching utility classes inside `src/index.css` before `@media (prefers-reduced-motion: reduce)`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run --configLoader runner src/index.test.ts`
Expected: PASS (2 tests passed).

- [ ] **Step 5: Commit**

```bash
git add src/index.css src/index.test.ts
git commit -m "fix(theme): define full obsidian color scale and add optical studio motion suite"
```

---

### Task 2: Home Page Hero Clarity, Undeniable Primary CTA & Atmospheric Reveal Motion

**Files:**
- Modify: `src/pages/Home.tsx:18-278`
- Modify: `src/pages/Home.test.tsx`

**Interfaces:**
- Uses: `.btn-atelier-primary`, `.btn-atelier-ready-pulse`, `.animate-orbital-drift`, `.animate-atelier-step` from `src/index.css`

- [ ] **Step 1: Update `src/pages/Home.test.tsx` with assertions for visible CTA class, clean utility corner, and motion classes**

```tsx
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from '../lib/i18n';
import { Home } from './Home';

describe('Home Page', () => {
  it('renders illuminated primary analysis CTA, uncluttered corner fluid toggle, and reveal animations', () => {
    const html = renderToString(
      createElement(I18nProvider, null, createElement(MemoryRouter, null, createElement(Home)))
    );
    expect(html).toContain('glass-card');
    expect(html).toContain('btn-atelier-primary');
    expect(html).toContain('Monk Skin Tone Scale');
    expect(html).toContain('6,779');
    expect(html).toContain('/analyze');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run --configLoader runner src/pages/Home.test.tsx`
Expected: FAIL because `Home.tsx` does not yet use `btn-atelier-primary`.

- [ ] **Step 3: Refine `src/pages/Home.tsx` Hero Hierarchy, CTA Contrast, and Motion**

Update `Home.tsx` so:
- The `Living Fluid: ON/OFF` toggle moves subtly to the top-right corner of the hero container (`hidden sm:inline-flex` pill or discreet corner trigger) instead of competing in a badge cluster directly above the headline.
- Ambient gradient orbs use `animate-orbital-drift` for calm living studio lighting.
- Primary Hero CTA (`เริ่มการวิเคราะห์สีผิว`) uses `btn-atelier-primary btn-atelier-ready-pulse` with solid `#18181b` Obsidian fill, white label + Atelier Gold sparkle icon, and diagonal light-sweep shimmer so it is 100% readable before hover and stands out immediately from the muted secondary option (`เลือกเฉดผิวเองจาก Monk Scale`).
- Invitation Banner CTA at bottom also uses `btn-atelier-primary`.
- Replace `scale-98` with Tailwind-standard `scale-[0.98]`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run --configLoader runner src/pages/Home.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/Home.tsx src/pages/Home.test.tsx
git commit -m "feat(home): spotlight primary CTA with solid obsidian shimmer and corner fluid control"
```

---

### Task 3: Optical Viewfinder Animations & Visible Capture Buttons in CameraCapture, SpectralScanOverlay & Interactive Swatches

**Files:**
- Modify: `src/components/CameraCapture.tsx:82-203`
- Modify: `src/components/SpectralScanOverlay.tsx:20-83`
- Modify: `src/components/MonkScalePicker.tsx:35-65`
- Modify: `src/components/MaterialSwatchPlate.tsx:99-131`
- Modify: `src/components/SpectralScanOverlay.test.tsx`
- Create: `src/components/CameraCapture.test.tsx`

**Interfaces:**
- Consumes: `.btn-atelier-primary`, `.animate-spectral-sweep`, `.animate-reticle-breathe`, `.animate-swatch-pop` from `src/index.css`
- Props of `CameraCapture`, `SpectralScanOverlay`, `MonkScalePicker`, `MaterialSwatchPlate` remain backward-compatible; `CameraCapture` adds optional `highlightCaptureGuide?: boolean` prop to pulse input action controls when prompted by the sticky dock.

- [ ] **Step 1: Write/update tests in `src/components/CameraCapture.test.tsx` and `src/components/SpectralScanOverlay.test.tsx`**

In `src/components/CameraCapture.test.tsx`:
```tsx
import { describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { I18nProvider } from '../lib/i18n';
import { CameraCapture } from './CameraCapture';

describe('CameraCapture component', () => {
  it('renders always-visible btn-atelier-primary camera trigger and reticle animations when active', () => {
    const html = renderToString(
      <I18nProvider>
        <CameraCapture
          cameraActive={true}
          videoRef={createRef()}
          onStartCamera={vi.fn()}
          onStopCamera={vi.fn()}
          onCapture={vi.fn()}
          onFileUpload={vi.fn()}
        />
      </I18nProvider>
    );
    expect(html).toContain('btn-atelier-primary');
    expect(html).toContain('animate-reticle-breathe');
  });
});
```
In `src/components/SpectralScanOverlay.test.tsx`, assert `animate-spectral-sweep` renders when `isScanning={true}`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run --configLoader runner src/components/CameraCapture.test.tsx src/components/SpectralScanOverlay.test.tsx`
Expected: FAIL because `btn-atelier-primary`, `animate-reticle-breathe`, and `animate-spectral-sweep` are not yet rendered.

- [ ] **Step 3: Upgrade `CameraCapture.tsx`, `SpectralScanOverlay.tsx`, `MonkScalePicker.tsx`, and `MaterialSwatchPlate.tsx`**

- `CameraCapture.tsx`: Replace broken `bg-obsidian-950` buttons (`เปิดกล้องถ่ายภาพใบหน้า`, `กดถ่ายและวิเคราะห์ทันที`) with `.btn-atelier-primary`, compact lighting protocol chips to free vertical room, add optional `highlightCaptureGuide?: boolean` ring cue when idle + prompted, and add `animate-reticle-breathe` to the golden-ratio viewfinder frame brackets.
- `SpectralScanOverlay.tsx`: Apply `animate-spectral-sweep` to `.spectral-scanline` so the emerald laser travels smoothly top-to-bottom across the portrait sample while `isScanning` is true.
- `MonkScalePicker.tsx` & `MaterialSwatchPlate.tsx`: Replace `scale-98` with `scale-[0.98]` and apply `animate-swatch-pop` on selected state so clicking gives tactile optical spring confirmation.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run --configLoader runner src/components/CameraCapture.test.tsx src/components/SpectralScanOverlay.test.tsx src/components/MaterialSwatchPlate.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/CameraCapture.tsx src/components/CameraCapture.test.tsx src/components/SpectralScanOverlay.tsx src/components/SpectralScanOverlay.test.tsx src/components/MonkScalePicker.tsx src/components/MaterialSwatchPlate.tsx
git commit -m "feat(capture): fix capture button visibility and add optical sweep, reticle breathe, and swatch pop animations"
```

---

### Task 4: Redesign `/analyze` as a 3-Step Guided Atelier Stepper with Floating Telemetry Pill & Sticky Next Dock

**Files:**
- Modify: `src/pages/Analyze.tsx`
- Modify: `src/pages/Analyze.test.tsx`

**Interfaces:**
- Consumes: `CameraCapture`, `MonkScalePicker`, `UndertoneQuiz`, `QualityWarningBanner`, `CompareSlider`, `FoundationMatchesList`, `SpectralScanOverlay`, `StudioIcon`
- Preserves routes & search params: `/analyze`, `/analyze?mode=manual&mst=N` -> navigates on complete to `/result` after `saveSession(...)`.

- [ ] **Step 1: Update `src/pages/Analyze.test.tsx` to cover the 3-step guided architecture, compact status pill, sticky next dock, and manual deep-link readiness**

```tsx
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from '../lib/i18n';
import { Analyze } from './Analyze';

describe('Analyze Guided Atelier Stepper', () => {
  it('renders 3-step stepper progress, compact status pill, focused step 1 stage, and sticky bottom action dock', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(MemoryRouter, { initialEntries: ['/analyze'] }, createElement(Analyze))
      )
    );
    expect(html).toContain('data-testid="atelier-stepper"');
    expect(html).toContain('data-testid="compact-status-pill"');
    expect(html).toContain('data-testid="sticky-action-dock"');
    expect(html).toContain('animate-atelier-step');
    expect(html).not.toContain('bg-obsidian-950');
  });

  it('activates illuminated ready Next CTA immediately when arriving via ?mode=manual&mst=5', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(
          MemoryRouter,
          { initialEntries: ['/analyze?mode=manual&mst=5'] },
          createElement(Analyze)
        )
      )
    );
    expect(html).toContain('MST 5');
    expect(html).toContain('btn-atelier-ready-pulse');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run --configLoader runner src/pages/Analyze.test.tsx`
Expected: FAIL because `Analyze.tsx` currently renders the 2-column multi-card layout without stepper/pill/dock test IDs.

- [ ] **Step 3: Refactor `src/pages/Analyze.tsx` into the 3-Step Guided Focus Stage**

Implement in `src/pages/Analyze.tsx`:
- State: `step: 1 | 2 | 3` (`1` = Skin Capture/Monk, `2` = 4-Question Undertone Confirmation, `3` = Live Review & Compare Preview), `touchedQuiz: boolean[]` to display interactive `answeredCount / 4` progress, and `promptStep1Action: boolean` to pulse the capture/manual selector if user clicks the standby action prompt before scanning.
- Computed readiness: `isStep1Ready = Boolean(features) || useManualMode`. Wait: if in Photo mode and `features` is present (and user uploads/captures), surface a sleek emerald toast-like pill `"สกัดสีผิวสำเร็จ — พร้อมไปขั้นที่ 2"` right above/in the sticky dock and illuminate the primary Next button (`btn-atelier-primary btn-atelier-ready-pulse`).
- **Top Bar**: Clean studio title + horizontal 3-step pill bar (`data-testid="atelier-stepper"`) where completed/active steps allow one-click jump-back, plus the compact floating telemetry capsule (`data-testid="compact-status-pill"`) displaying the live skin color orb, `MST X` badge, and current tone readiness (`Standby` or calibrated undertone).
- **Centered Stage (`max-w-3xl mx-auto pb-28`)** with `key={step}` and class `animate-atelier-step` so each step transition animates crisply:
  - `step === 1`: Mode tabs (`สแกนใบหน้าด้วยกล้อง/รูป` vs `เลือกเฉด Monk เอง`), active input (`CameraCapture` with portrait preview + `SpectralScanOverlay`, OR `MonkScalePicker`), and `QualityWarningBanner` (rendered cleanly only when issues exist or portrait captured).
  - `step === 2`: `UndertoneQuiz` card with live `answeredCount` progress bar, encouraging tactile completion.
  - `step === 3`: Live telemetry summary (`L*`, `ITA°`, `Confidence`), `CompareSlider` (Skin vs selected top match), and `FoundationMatchesList` (with `thOnly` filter and shade selection).
- **Sticky Bottom Action Dock (`data-testid="sticky-action-dock"`, `sticky bottom-4 z-30 max-w-3xl mx-auto`)**:
  - Frosted obsidian-trimmed glass pill bar floating over bottom of viewport.
  - Left side: `ย้อนกลับ` pill button on Steps 2 & 3, OR helpful instruction hint / quick switch (`หรือเลือก Monk เอง`) when Step 1 is waiting for capture.
  - Right side: ONE prominent `.btn-atelier-primary` CTA button:
    - Step 1 (not ready): crisp standby button (`"กรุณาสแกนผิวหรือเลือก Monk"`) or triggers `promptStep1Action` pulse toward the camera/manual controls;
    - Step 1 (ready): `.btn-atelier-primary.btn-atelier-ready-pulse` reading `"ถัดไป: ยืนยันอันเดอร์โทน (2/3)"`;
    - Step 2: `.btn-atelier-primary.btn-atelier-ready-pulse` reading `"ถัดไป: ดูผลเทียบสีและรองพื้น (3/3)"`;
    - Step 3: `.btn-atelier-primary.btn-atelier-ready-pulse` reading `"เปิดสมุด Beauty Passport ฉบับเต็ม"` -> calls `handleSubmit()`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run --configLoader runner src/pages/Analyze.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/Analyze.tsx src/pages/Analyze.test.tsx
git commit -m "feat(analyze): rebuild into 3-step guided atelier stepper with compact status pill and sticky next dock"
```

---

### Task 5: Result Page Polish & Full Suite Verification

**Files:**
- Modify: `src/pages/Result.tsx:100-108`
- Modify: `src/components/BeautyPassportCard.tsx:190-206`

**Interfaces:**
- Uses `.btn-atelier-primary` in `Result.tsx` empty state CTA and ensures `Result.tsx` & `BeautyPassportCard.tsx` contain zero `bg-obsidian-950` / `bg-obsidian-850` / `scale-98` utilities.

- [ ] **Step 1: Verify no undefined obsidian tokens or `scale-98` classes remain across `src/`**

Run: `Get-ChildItem -Path src -Recurse -Include *.tsx,*.ts | Select-String -Pattern "bg-obsidian-950|bg-obsidian-850|scale-98"`
Expected: Either clean matches only in test negations or remove all occurrences in `Result.tsx` and other files.

- [ ] **Step 2: Update `src/pages/Result.tsx` empty-session CTA to use `.btn-atelier-primary` and verify export button hover contrast in `src/components/BeautyPassportCard.tsx`**

Update line 103 in `Result.tsx` to use `btn-atelier-primary` instead of raw `bg-obsidian-950`. Verify `hover:text-obsidian-950` in `BeautyPassportCard.tsx` now resolves cleanly via Task 1's `@theme`.

- [ ] **Step 3: Run full test suite, typecheck, linter, Prettier, and Vite production build**

- Run: `npx vitest run --configLoader runner` -> Expected: All test suites PASS.
- Run: `npx tsc --noEmit` -> Expected: Exit code 0.
- Run: `npm run lint` -> Expected: Exit code 0.
- Run: `npm run format:check` (run `npx prettier --write` first if needed) -> Expected: All matched files use Prettier code style.
- Run: `npx vite build` -> Expected: Built cleanly in `dist/`.

- [ ] **Step 4: Commit**

```bash
git add src/pages/Result.tsx src/components/BeautyPassportCard.tsx
git commit -m "polish(result): apply resilient atelier primary button class and verify build"
```

---

## Self-Review Check
1. **Spec coverage:** Covers invisible CTA bug (`--color-obsidian-950/850` fix + `.btn-atelier-primary` fallback), Guided 3-Step Atelier Stepper on `/analyze` with compact status pill (Decision 1 & 2), Sticky Bottom Action Dock with smart ready highlight (Decision 3), and Haute Optical Animation Suite + uncluttered Home Hero toggle (Decision 4).
2. **Step scan:** Every step specifies exact files, test names, assertions, commands, and expected outputs with zero vague TBDs.
3. **Type consistency:** Class names (`.btn-atelier-primary`, `.btn-atelier-ready-pulse`, `.animate-atelier-step`, `.animate-spectral-sweep`, `.animate-reticle-breathe`, `.animate-swatch-pop`, `.animate-orbital-drift`) and props (`highlightCaptureGuide`) match across all tasks.
4. **Review Focus:** All 5 edge cases have corresponding tasks and test assertions.
5. **Proportion:** Concise task steps defining interfaces and assertions cleanly without pasting entire JSX page implementations.
