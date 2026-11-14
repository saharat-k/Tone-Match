# ToneMatch UI Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the ToneMatch user interface into an Awwwards-caliber personal cosmetic colorimetry atelier ("Haute Parfumerie & Precision Optical Studio") featuring a two-tier viewfinder with live lux meter and post-capture spectral scanline, tactile material quiz deck, viscous WebGL pigment emulsion with context-loss fallback, 3D gyroscopic Beauty Passport card with 1080x1920 Instagram Story client-side export, and a fully polished shell covering all pages while strictly upholding 100% client-side privacy.

**Architecture:** Presentation-layer complete overhaul using React 19, Tailwind CSS v4, bespoke stroke-based SVG icons, HTML5 Canvas 2D overlays, WebGL shader tuning, and SSR-safe string-rendered Vitest tests. Core color science, MediaPipe pipeline, and contracts in `src/lib/` remain untouched.

**Tech Stack:** React 19, TypeScript 5.7, Tailwind CSS 4.0, Vite 6, WebGL2, MediaPipe Tasks Vision, HTML5 Canvas 2D, Vitest (Node SSR mode).

**Spec:** docs/superpowers/specs/2026-11-14-ui-rebuild-spec.md

## Global Constraints

- **100% Client-Side Privacy:** Absolutely zero biometric data, face patches, or camera frames sent to any server. All processing in volatile client RAM.
- **Full Bilingual Support:** All visible text and aria-labels must route through `useI18n()` (TH/EN).
- **Zero External Icon Bloat:** Do NOT install external icon libraries; implement bespoke SVG icons in `StudioIcons.tsx` to maintain minimal bundle size and avoid package install locks.
- **Test Architecture Invariant:** Tests run in Node environment using `renderToString` from `react-dom/server` (do not rely on `happy-dom`/`jsdom` DOM globals).
- **Legal Attributions:** Preserve Dr. Ellis Monk / Google (CC BY 4.0) and The Pudding (MIT) credits on all relevant pages.
- **Non-Destructive Overhaul:** Preserve all existing business logic, adapter interfaces (`SkinAnalyzer`, `ProductMatcher`), and CIELAB colorimetry algorithms.

## Review Focus

1. **WebGL Context Loss in `LiquidEther.tsx`:** When GPU context is lost during window minimize or mobile tab switch, the canvas must gracefully fall back to a CSS mesh gradient and restore cleanly upon `webglcontextrestored` without uncaught runtime errors.
2. **Mobile Camera Viewfinder Performance:** When camera is streaming on low-end mobile devices, FPS must remain 60fps by only reading a 16x16 downsampled video canvas for lux calculation (deferring heavy MediaPipe 478-landmark inference until shutter click).
3. **Story Canvas Export with Unloaded Fonts:** When generating the 1080x1920 social image, canvas text rendering must await `document.fonts.ready` so typography renders in `Cormorant Garamond` and `Noto Sans Thai` rather than falling back to default system serif.
4. **Thai Typography Clipping:** When rendering Thai text with stacked vowels/tone marks (`ที่`, `ยิ่ง`, `สระอุ/อู`), cards and buttons must provide sufficient line-height (`leading-relaxed`) and vertical padding to prevent vertical glyph clipping.
5. **Brand Diversity Deduplication:** In `shades.ts`, top recommendation slots must maintain brand diversity deduplication logic, preventing a single brand from monopolizing the top results.

---

### Task 1: High-Fashion Design Tokens, Cormorant Typography & Bespoke Studio Icons

**Files:**
- Modify: `index.html` (Add Google Fonts `Cormorant Garamond` and `Geist Mono`)
- Modify: `src/index.css` (Add atelier design tokens, noise grain, chiseled borders, and typography utility classes)
- Create: `src/components/icons/StudioIcons.tsx` (Scalable stroke SVG icons: Camera, Sparkles, Shield, Palette, Lux, Sliders, Check, Close, Export, Share, Copy)
- Create: `src/components/icons/StudioIcons.test.tsx`
- Modify: `src/components/ErrorBoundary.tsx` (Upgrade styling to new tokens and bilingual i18n)

**Interfaces:**
- Produces:
  ```tsx
  export type StudioIconName = 'camera' | 'sparkles' | 'shield' | 'palette' | 'lux' | 'sliders' | 'check' | 'close' | 'export' | 'share' | 'copy';
  export function StudioIcon({ name, className }: { name: StudioIconName; className?: string }): JSX.Element;
  ```

- [ ] **Step 1: Write unit test in `StudioIcons.test.tsx` using `renderToString` verifying SVG elements and paths render correctly**
- [ ] **Step 2: Run test with external config to verify it fails**
- [ ] **Step 3: Update `index.html` with Google Fonts `Cormorant Garamond` and `Geist Mono`**
- [ ] **Step 4: Update `src/index.css` with `@theme` extensions for `--font-serif`, `--color-alabaster`, `--color-obsidian`, and noise texture**
- [ ] **Step 5: Implement `StudioIcons.tsx` with bespoke geometric vector icons**
- [ ] **Step 6: Update `ErrorBoundary.tsx` to use design tokens and bilingual strings**
- [ ] **Step 7: Run tests and verify passing**
- [ ] **Step 8: Verify `npx tsc --noEmit` and `npm run lint`**

---

### Task 2: Two-Tier Optical Camera Viewfinder & Post-Capture Spectral Overlay

**Files:**
- Modify: `src/components/CameraCapture.tsx`
- Create: `src/components/SpectralScanOverlay.tsx`
- Modify: `src/lib/mediapipe.ts` (Export landmark coordinate extractor for post-capture visualization)
- Create: `src/components/SpectralScanOverlay.test.tsx`

**Interfaces:**
- Real-time Guide: Golden-ratio luxury reticle + lightweight 16x16 sub-sampled Lux Meter calculating average luminance without running heavy WASM models during live video.
- Spectral Overlay:
  ```tsx
  export interface SpectralScanOverlayProps {
    landmarks: { x: number; y: number }[] | null;
    rois: Array<{ name: string; x: number; y: number; width: number; height: number }> | null;
    isScanning: boolean;
  }
  export function SpectralScanOverlay(props: SpectralScanOverlayProps): JSX.Element;
  ```

- [ ] **Step 1: Write unit test in `SpectralScanOverlay.test.tsx` verifying component renders scanline container and landmark canvas structure**
- [ ] **Step 2: Run test to verify it fails**
- [ ] **Step 3: Implement `SpectralScanOverlay.tsx` with smooth scanline animation and ROI ring targets**
- [ ] **Step 4: Refactor `CameraCapture.tsx` to integrate live lux gauge, golden ratio guides, and bespoke studio icons**
- [ ] **Step 5: Run tests and verify passing**
- [ ] **Step 6: Verify `npx tsc --noEmit` and `npm run lint`**

---

### Task 3: Tactile Physical Material Undertone Quiz Deck

**Files:**
- Create: `src/components/MaterialSwatchPlate.tsx`
- Modify: `src/components/UndertoneQuiz.tsx`
- Create: `src/components/MaterialSwatchPlate.test.tsx`

**Interfaces:**
- Produces:
  ```tsx
  export interface MaterialSwatchPlateProps {
    type: 'gold' | 'silver' | 'vein-cool' | 'vein-warm' | 'silk-cream' | 'cotton-white' | 'peach-velvet' | 'berry-rose';
    label: string;
    sublabel?: string;
    selected: boolean;
    onClick: () => void;
  }
  export function MaterialSwatchPlate(props: MaterialSwatchPlateProps): JSX.Element;
  ```

- [ ] **Step 1: Write unit test in `MaterialSwatchPlate.test.tsx` verifying HTML output structure and active classes**
- [ ] **Step 2: Run test to verify it fails**
- [ ] **Step 3: Implement `MaterialSwatchPlate.tsx` with CSS gradient foils and tactile active states**
- [ ] **Step 4: Refactor `UndertoneQuiz.tsx` to display questions as an interactive luxury material gallery**
- [ ] **Step 5: Run tests and verify passing**
- [ ] **Step 6: Verify `npx tsc --noEmit` and `npm run lint`**

---

### Task 4: Unified Continuous Studio Workstation (`Analyze.tsx`)

**Files:**
- Modify: `src/pages/Analyze.tsx`
- Modify: `src/pages/Analyze.test.tsx`

**Interfaces:**
- Seamless flow:
  1. Optical Scan / Photo Upload with immediate real-time lighting feedback and post-capture scan overlay.
  2. Fluid transition directly into Undertone Material Confirmation.
  3. Live Dossier in "Atelier Standby Mode" displaying shimmering skeletal gauges rather than confusing dummy numbers (`64.2`, `+24.8°`) prior to analysis.

- [ ] **Step 1: Update `Analyze.test.tsx` to verify new unified workstation layout and standby state**
- [ ] **Step 2: Run test to verify it fails**
- [ ] **Step 3: Refactor `Analyze.tsx` into a cohesive, uninterrupted colorimetry atelier**
- [ ] **Step 4: Run tests and verify passing**
- [ ] **Step 5: Verify `npx tsc --noEmit` and `npm run lint`**

---

### Task 5: 3D Beauty Passport Card, Macro Skin Blending & 1-Click Story Exporter

**Files:**
- Create: `src/components/BeautyPassportCard.tsx`
- Create: `src/lib/exportCard.ts` (Client-side 1080x1920 high-res canvas generator with font readiness check)
- Modify: `src/components/CompareSlider.tsx` (Add macro skin texture blending filter)
- Modify: `src/components/ColorPaletteDisplay.tsx` (Luxury compact pans with matte/shimmer textures)
- Modify: `src/pages/Result.tsx`
- Create: `src/components/BeautyPassportCard.test.tsx`
- Create: `src/lib/exportCard.test.ts`

**Interfaces:**
- Produces:
  ```tsx
  export interface BeautyPassportCardProps {
    analysis: AnalysisResult;
    topMatch: FoundationMatch | null;
    onExportStory?: () => void;
  }
  export function BeautyPassportCard(props: BeautyPassportCardProps): JSX.Element;
  export function exportBeautyPassportToPng(analysis: AnalysisResult, topMatch: FoundationMatch | null, lang: 'th' | 'en'): Promise<string>;
  ```

- [ ] **Step 1: Write unit tests for `exportBeautyPassportToPng` and `BeautyPassportCard`**
- [ ] **Step 2: Run tests to verify they fail**
- [ ] **Step 3: Implement `exportCard.ts` with OffscreenCanvas/HTML5 Canvas, waiting for `document.fonts.ready`**
- [ ] **Step 4: Implement `BeautyPassportCard.tsx` with 3D tilt, specular glare, and export trigger**
- [ ] **Step 5: Update `CompareSlider.tsx` with macro skin texture simulation**
- [ ] **Step 6: Update `Result.tsx` to integrate the Beauty Passport Card, compact pans, and export flow**
- [ ] **Step 7: Run tests and verify passing**
- [ ] **Step 8: Verify `npx tsc --noEmit` and `npm run lint`**

---

### Task 6: Resilient WebGL Fluid, Complete Shell & Documentation Pages Overhaul

**Files:**
- Modify: `src/components/LiquidEther.tsx` (Add `webglcontextlost` handling, graceful CSS mesh gradient fallback, and pigment viscosity tuning)
- Modify: `src/pages/Home.tsx` (Editorial hero showcase, interactive Monk Dial, and studio icons)
- Modify: `src/App.tsx` (Luxury floating navigation bar with privacy badge and language toggle)
- Modify: `src/pages/Method.tsx` (Upgrade all hardcoded hex cards and formulas to new design tokens and bespoke icons)
- Modify: `src/pages/Privacy.tsx` (Upgrade to atelier cards, bespoke shields, and clear PDPA/GDPR badges)
- Modify: `src/components/LiquidEther.test.tsx`
- Modify: `src/pages/Home.test.tsx`
- Modify: `src/App.test.tsx`

**Interfaces:**
- Guarantees 100% visual consistency across all 5 routes (`/`, `/analyze`, `/result`, `/method`, `/privacy`).
- LiquidEther gracefully survives GPU context loss without crashing.

- [ ] **Step 1: Update unit tests for `LiquidEther`, `Home`, and `App`**
- [ ] **Step 2: Run tests to verify they fail**
- [ ] **Step 3: Update `LiquidEther.tsx` with context loss event listeners and CSS mesh fallback**
- [ ] **Step 4: Upgrade `Home.tsx` and `App.tsx` to the luxury editorial aesthetic**
- [ ] **Step 5: Upgrade `Method.tsx` and `Privacy.tsx` to match the atelier design system**
- [ ] **Step 6: Run tests and verify passing**
- [ ] **Step 7: Run `npx tsc --noEmit`, `npm run lint`, and `npm run format:check`**
