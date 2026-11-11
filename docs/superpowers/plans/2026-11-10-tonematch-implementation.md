# ToneMatch Implementation Plan (v3 — Zero-Training Pre-trained Models + Weighted k-NN + Pluggable API)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build ToneMatch, a zero-training, privacy-first bilingual (TH/EN) web app that uses **pre-trained Google MediaPipe models** (`face_landmarker.task` + `selfie_multiclass_256x256.tflite`), **Color Science (CIELAB, ITA°, CIEDE2000)**, and **Zero-Training Distance-Weighted k-NN ($k=15$) over 6,816 foundation shades (`allShades.csv`)** to analyze skin depth (Monk 1–10) and undertone (Warm/Cool/Neutral) and recommend matching cosmetics, with pluggable async interfaces (`SkinAnalyzer`, `ProductMatcher`, `WhiteBalanceStrategy`) ready for external Pre-trained Models or REST APIs.

**Architecture:** Three-layer decoupled design requiring **zero custom model training**:

1. **Pre-trained Browser Vision Layer:** Uses Google MediaPipe's pre-trained `face_landmarker.task` (478 3D landmarks) and `selfie_multiclass_256x256.tflite` (6-class segmentation masking `Face Skin (3)` vs `Hair/Bangs (1)`, `Clothes (4)`, `Glasses/Accessories (5)`, and `Background (0)`) to extract an anonymized 18-feature `SkinFeatureVector`.
2. **Zero-Training Hybrid Analyzer & Pluggable Contracts (`src/lib/contracts.ts`):** By default runs `HybridZeroTrainingAnalyzer` in-browser (combining 50% CIELAB Hue Angle $h_{ab}$ + 50% Distance-Weighted CIEDE2000 $k$-NN over `allShades.csv`, fused 60/40 with the 4-question undertone quiz). Can switch via `.env` (`VITE_ANALYZER_MODE`, `VITE_MATCHER_MODE`) to `RemoteApiAnalyzer` / `RemoteCatalogMatcher` (e.g., bridging to Hugging Face pre-trained models `haic-hmgu/monk-skin-tone-prediction-swin-t` or `jiwoonkim00/personal-color-classifier`).
3. **Static React + TypeScript UI:** Uses `createHashRouter` and `sessionStorage` (numeric state only) for GitHub Pages deployment.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS v4, `react-router` (`createHashRouter`), `@mediapipe/tasks-vision`, Vitest. _(Ponytail cuts: no `culori`, no `i18next`, no `papaparse` — pure TypeScript color math, 30-line i18n context, and a 25-line RFC-4180 CSV parser)._

**Spec:**

- `docs/superpowers/specs/2026-11-10-tonematch-design.md`
- `docs/superpowers/specs/2026-11-11-ml-api-extensibility-guide.md`
- `docs/api-contract.openapi.yaml`

## Global Constraints

- **100% Zero Custom Training Required:** Every component must work out of the box using downloaded pre-trained model weights (`face_landmarker.task`, `selfie_multiclass_256x256.tflite`) and instance-based `Weighted k-NN` over `allShades.csv`.
- **Privacy & Consent Boundary:** In `local-*` modes, zero bytes leave the browser. In `remote-api` mode, only the numerical `SkinFeatureVector` is sent by default; sending `skinPatchesBase64` requires `userConsentGranted === true` or throws a validation error. Raw photos are never written to `localStorage` or `sessionStorage`.
- **Pluggable Async Contracts:** UI components must never import concrete analyzers or `shades.json` directly; they must call `SkinAnalyzer.analyze(...)` and `ProductMatcher.matchFoundations(...)` returning `Promise<...>`.
- **Fairness Anti-goal:** Color math and shade matching must support all 10 Monk Skin Tone levels (`#f6ede4` to `#292420`) without biasing dark/tan skin toward Warm via UV-tanning questions.
- **No Unbounded White Balance:** Channel gains in white balance must be clamped to `[0.88, 1.15]` and ignore hair, clothes, and saturated pixels.
- **Two-Stage Foundation Ranking:** Candidate shades must pass the lightness gate `|ΔL*| <= 6.0` before sorting by `ΔE_eff = ΔE2000 + P_undertone` (`0` match, `+0.5` neutral, `+1.2` opposite).
- **Perceptual Match Percentage:** `Match% = Math.round(100 * Math.exp(-Math.pow(deltaE2000 / 8.0, 2)))`.

## Review Focus

1. **Zero/near-zero $b^\*$ in $\text{ITA}^\circ$ calculation:** When $b^* = 0$, $\arctan((L^* - 50) / b^*)$ must use `Math.atan2(L - 50, b)` instead of division so it never returns `NaN` (tested in Task 1).
2. **MAC `NC` / `NW` inverted shade codes:** `MAC Studio Fix NC30` must classify as `warm` and `NW25` as `cool`, while generic codes like `240C` do not falsely override chromatic hue when `C` is ambiguous (tested in Task 2).
3. **Malformed CSV rows & duplicate shades:** Rows with missing/invalid hex codes or duplicate `brand + product + specific` must be dropped cleanly during build (tested in Task 2).
4. **Segmentation mask + Occluded ROI rejection (bangs / eyeglasses):** Pixels where `selfie_multiclass_256x256` class is `1 (Hair)`, `4 (Clothes)`, or `5 (Glasses/Accessories)` must be excluded before ROI aggregation, and any ROI differing from the group median by $\Delta E_{2000} > 6.0$ must be discarded automatically (tested in Task 3).
5. **Consent enforcement on `RemoteApiAnalyzer`:** Attempting to send `skinPatchesBase64` via `RemoteApiAnalyzer` when `userConsentGranted` is `false` or omitted must reject immediately before calling `fetch` (tested in Task 5).

---

## File Map

- `src/lib/contracts.ts` — Core domain types (`RGB`, `Lab`, `Undertone`, `MonkLevel`, `SkinFeatureVector`, `SegmentationClass`) and the 3 pluggable async interfaces (`WhiteBalanceStrategy`, `SkinAnalyzer`, `ProductMatcher`).
- `src/lib/color.ts` — Pure TypeScript color conversions (`hexToRgb`, `rgbToLab`, `deltaE2000`, `calcItaAngle`, `MONK_SCALE`, `nearestMonkLevel`, `scoreImageUndertone`, `deltaEToMatchPercent`).
- `src/lib/color.test.ts` — Unit tests verified against Sharma et al. (2005) CIEDE2000 benchmark pairs and Monk 1–10 swatches.
- `src/data/th-brands.json` — Curated list of international brands available in Thailand counters/Sephora TH.
- `scripts/build-shades.ts` — Fetches/reads `allShades.csv`, classifies shade undertones (with MAC `NC/NW` rule + CIELAB hue fallback), computes empirical neutral hue baselines per $L^*$ band, writes `public/data/shades.json`, and prints a **Feasibility & Coverage Report** across Monk 1–10.
- `src/lib/shades.ts` — `StaticJsonMatcher` implementing `ProductMatcher`, `classifyShadeUndertone`, `matchFoundations`, and **Zero-Training `computeKnnUndertoneScore(skinLab, shades, k = 15)`**.
- `src/lib/shades.test.ts` — Unit tests for shade classification, lightness gate `|ΔL*| <= 6.0`, `MAC NC/NW` handling, and `computeKnnUndertoneScore`.
- `src/lib/vision.ts` — `ScleraShadesOfGrayWB` implementing `WhiteBalanceStrategy`, 4-ROI pixel extraction integrated with `selfie_multiclass_256x256` segmentation mask (`0..5`), outlier ROI rejection ($\Delta E_{2000} > 6.0$), and `buildSkinFeatureVector`.
- `src/lib/vision.test.ts` — Unit tests for segmentation mask filtering, ROI outlier rejection, gain clamping, and `SkinFeatureVector` construction.
- `src/lib/scoring.ts` — `HybridZeroTrainingAnalyzer` (50% Colorimetric Hue + 50% `allShades.csv` Weighted k-NN, fused 60/40 with the 4-question quiz) and `ColorScienceOnlyAnalyzer` implementing `SkinAnalyzer`.
- `src/lib/scoring.test.ts` — Unit tests for hybrid k-NN + hue scoring, 60/40 weighting, conflict confidence downgrade, and both manual override modes (`lightness_only` vs `replace_all`).
- `src/lib/adapters/remoteApi.ts` — `RemoteApiAnalyzer` and `RemoteCatalogMatcher` implementing `SkinAnalyzer` and `ProductMatcher` over HTTP (`POST /v1/analyze-skin`, `POST /v1/match-products`) with privacy consent gate, plus `createSkinAnalyzer()` / `createProductMatcher()` factory registry.
- `src/lib/adapters/remoteApi.test.ts` — Unit tests for adapter switching, OpenAPI payload conformance, and consent gate enforcement.
- `src/lib/palettes.ts` — Static 9-bucket (`3 undertones × 3 depth groups`) lip, blush, and eyeshadow palettes (recommended + avoid swatches).
- `src/lib/i18n.tsx` — Lightweight TH/EN dictionary and React context.
- `src/lib/storage.ts` — `sessionStorage` wrapper that persists numeric `AnalysisSession` and strips any image data.
- `src/App.tsx` & `src/pages/{Home,Analyze,Result,Method,Privacy}.tsx` — UI routes calling only `createSkinAnalyzer()` and `createProductMatcher()`.
- `scripts/benchmark-analyzers.ts` — CLI harness comparing accuracy and lighting stability between `ColorScienceOnlyAnalyzer` and `HybridZeroTrainingAnalyzer` (with k-NN over `allShades.csv`) across Monk 1–10 and 4 lighting conditions, writing `docs/evaluation-report.md`.

---

### Task 1: Project Setup, Pluggable Contracts & Verified Color Science Core (`src/lib/contracts.ts` & `src/lib/color.ts`)

**Files:**

- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
- Create: `src/lib/contracts.ts`
- Create: `src/lib/color.ts`
- Test: `src/lib/color.test.ts`

**Interfaces:**

- Produces in `src/lib/contracts.ts`:
  - `export interface RGB { r: number; g: number; b: number }` (`0..255`)
  - `export interface Lab { L: number; a: number; b: number }`
  - `export type Undertone = 'warm' | 'cool' | 'neutral'`
  - `export type MonkLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10`
  - `export type QuizAnswer = -1 | 0 | 1`
  - `export type ConfidenceLevel = 'high' | 'medium' | 'low'`
  - `export type OverrideMode = 'none' | 'lightness_only' | 'replace_all'`
  - `export type RoiName = 'forehead' | 'leftCheek' | 'rightCheek' | 'chin'`
  - `export const enum SegmentationClass { Background = 0, Hair = 1, BodySkin = 2, FaceSkin = 3, Clothes = 4, Accessories = 5 }`
  - `export interface RoiSample { name: RoiName; lab: Lab; pixelCount: number; rejected: boolean; deltaEFromMedian: number }`
  - `export interface SkinFeatureVector { schemaVersion: '1.0'; aggregatedLab: Lab; itaAngleDeg: number; hueAngleDeg: number; chromaCab: number; neutralBaselineDeltaH: number; knnUndertoneScore?: number; roiDispersionDeltaE: number; validRoiCount: number; whiteBalanceGains: [number, number, number]; scleraReferenceValid: boolean; ambientLuminanceMean: number; rois: RoiSample[] }`
  - `export interface AnalyzeSkinRequest { features: SkinFeatureVector | null; quizAnswers: QuizAnswer[]; manualMonkLevel?: MonkLevel; overrideMode?: OverrideMode; hasQualityWarning?: boolean; userConsentGranted?: boolean; skinPatchesBase64?: string[] }`
  - `export interface AnalysisOutput { skinLab: Lab; monkLevel: MonkLevel; itaAngle: number; sImg: number | null; sQuiz: number; sTotal: number; undertone: Undertone; confidence: ConfidenceLevel; hasConflict: boolean; probabilities?: Record<Undertone, number>; modelId: string }`
  - `export interface WhiteBalanceStrategy { readonly id: string; computeGains(pixels: Uint8ClampedArray, scleraPixels?: RGB[], segMask?: Uint8Array): [number, number, number] }`
  - `export interface SkinAnalyzer { readonly id: string; readonly requiresImageUpload: boolean; analyze(req: AnalyzeSkinRequest): Promise<AnalysisOutput> }`
  - `export interface ProductMatcher { readonly id: string; matchFoundations(skinLab: Lab, undertone: Undertone, options?: { thOnly?: boolean; limit?: number }): Promise<FoundationMatch[]> }`
- Produces in `src/lib/color.ts`:
  - `MONK_SCALE`, `hexToRgb`, `rgbToLab`, `hexToLab`, `deltaE2000`, `calcItaAngle`, `deltaEToMatchPercent`, `nearestMonkLevel`, `neutralHueBaseline`, `scoreImageUndertone`

- [ ] **Step 1: Scaffold Vite + React + TypeScript + Vitest project and write failing color math tests in `src/lib/color.test.ts`**

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/color.test.ts`
Expected: FAIL with module `./color` not found.

- [ ] **Step 3: Implement `src/lib/contracts.ts` and `src/lib/color.ts`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/color.test.ts`
Expected: PASS (5 passed).

- [ ] **Step 5: Commit**

```bash
git init
git add package.json tsconfig.json vite.config.ts index.html src/lib/contracts.ts src/lib/color.ts src/lib/color.test.ts
git commit -m "feat(core): add pluggable ML/API contracts and verified CIELAB/CIEDE2000 math"
```

---

### Task 2: Data Verification Pipeline, Zero-Training Weighted k-NN & `StaticJsonMatcher` (`scripts/build-shades.ts` & `src/lib/shades.ts`)

**Files:**

- Create: `src/data/th-brands.json`
- Create: `src/lib/shades.ts`
- Create: `scripts/build-shades.ts`
- Create: `public/data/shades.json` (generated by script)
- Test: `src/lib/shades.test.ts`

**Interfaces:**

- Consumes: `Lab`, `Undertone`, `MonkLevel`, `ProductMatcher`, `FoundationShade`, `FoundationMatch` from `src/lib/contracts.ts`; color helpers from `src/lib/color.ts`
- Produces:
  - `export function classifyShadeUndertone(brand: string, description: string, specific: string, lab: Lab): Undertone`
  - `export function computeKnnUndertoneScore(skinLab: Lab, shades: FoundationShade[], k?: number): { score: number; probabilities: Record<Undertone, number> }`
  - `export function matchFoundations(skinLab: Lab, userUndertone: Undertone, shades: FoundationShade[], options?: { thOnly?: boolean; limit?: number }): FoundationMatch[]`
  - `export class StaticJsonMatcher implements ProductMatcher`

- [ ] **Step 1: Write the failing tests in `src/lib/shades.test.ts`**

Test:

1. `MAC NC30` -> `'warm'`, `MAC NW25` -> `'cool'`, `M·A·C NC42` -> `'warm'` (Review Focus #2).
2. Explicit `description` keywords (`warm/golden`, `cool/rosy`, `neutral`) before CIELAB hue fallback.
3. Lightness gate `|ΔL*| <= 6.0` prevents wrong-depth shades from winning via undertone bonus.
4. `computeKnnUndertoneScore(skinLab, shades, 15)` returns a positive score and highest `probabilities.warm` when surrounded by warm reference shades, and negative when surrounded by cool reference shades (Zero-Training k-NN).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/shades.test.ts`
Expected: FAIL with module `./shades` not found.

- [ ] **Step 3: Implement `src/data/th-brands.json`, `src/lib/shades.ts`, and `scripts/build-shades.ts`**

Implement `classifyShadeUndertone`, `computeKnnUndertoneScore` (using inverse-squared distance weights $w_i = 1 / (\Delta E_{2000, i} + 0.5)^2$ over the $k = 15$ nearest shades within $|\Delta L^*| \le 6.0$), `matchFoundations`, `StaticJsonMatcher`, and `scripts/build-shades.ts`.

- [ ] **Step 4: Run tests and execute `scripts/build-shades.ts` to verify dataset feasibility**

Run: `npx vitest run src/lib/shades.test.ts && npx tsx scripts/build-shades.ts`
Expected: PASS on unit tests, plus console table confirming >6,000 valid shades and coverage across all 10 Monk levels.

- [ ] **Step 5: Commit**

```bash
git add src/data/th-brands.json src/lib/shades.ts src/lib/shades.test.ts scripts/build-shades.ts public/data/shades.json
git commit -m "feat(data): build verified foundation catalog, Zero-Training k-NN, and StaticJsonMatcher"
```

---

### Task 3: Pre-trained Multiclass Segmentation Masking, 4-ROI Extraction & `WhiteBalanceStrategy` (`src/lib/vision.ts`)

**Files:**

- Create: `src/lib/vision.ts`
- Test: `src/lib/vision.test.ts`

**Interfaces:**

- Consumes: `RGB`, `Lab`, `RoiName`, `RoiSample`, `SegmentationClass`, `SkinFeatureVector`, `WhiteBalanceStrategy` from `src/lib/contracts.ts`; `rgbToLab`, `deltaE2000`, `calcItaAngle`, `neutralHueBaseline` from `src/lib/color.ts`
- Produces:
  - `export class ScleraShadesOfGrayWB implements WhiteBalanceStrategy`
  - `export function computeClampedWhiteBalanceGains(pixels: Uint8ClampedArray, scleraPixels?: RGB[], segMask?: Uint8Array): [number, number, number]`
  - `export function filterAndAggregateRois(roiRgbLists: Record<RoiName, RGB[]>, gains: [number, number, number]): { skinLab: Lab | null; rois: RoiSample[]; qualityIssues: QualityIssue[] }`
  - `export function buildSkinFeatureVector(skinLab: Lab, rois: RoiSample[], gains: [number, number, number], scleraValid: boolean, ambientLumMean: number, knnScore?: number): SkinFeatureVector`
  - `export function analyzeFacePixels(imageData: { data: Uint8ClampedArray; width: number; height: number }, landmarks: Point2D[], segMask?: Uint8Array, wbStrategy?: WhiteBalanceStrategy): VisionAnalysisResult`

- [ ] **Step 1: Write the failing tests in `src/lib/vision.test.ts`**

Test:

1. Clamping white balance gains to `[0.88, 1.15]` and ignoring `Hair (1)` and `Clothes (4)` pixels when `segMask` is provided.
2. Excluding pixels masked as `Hair (1)` or `Accessories/Glasses (5)` by `selfie_multiclass_256x256` and rejecting any remaining outlier ROI ($\Delta E_{2000} > 6.0$ from group median) (Review Focus #4).
3. Returning `insufficient_skin_pixels` when fewer than 2 coherent ROIs remain.
4. Constructing a complete `SkinFeatureVector`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/vision.test.ts`
Expected: FAIL with module `./vision` not found.

- [ ] **Step 3: Implement `src/lib/vision.ts`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/vision.test.ts`
Expected: PASS (4 passed).

- [ ] **Step 5: Commit**

```bash
git add src/lib/vision.ts src/lib/vision.test.ts
git commit -m "feat(vision): integrate pre-trained multiclass segmentation mask, 4-ROI outlier rejection, and clamped WB"
```

---

### Task 4: `HybridZeroTrainingAnalyzer` (Color Science + Weighted k-NN + Quiz Fusion) & 9-Bucket Palettes (`src/lib/scoring.ts` & `src/lib/palettes.ts`)

**Files:**

- Create: `src/lib/scoring.ts`
- Create: `src/lib/palettes.ts`
- Create: `src/lib/storage.ts`
- Test: `src/lib/scoring.test.ts`

**Interfaces:**

- Consumes: `SkinAnalyzer`, `AnalyzeSkinRequest`, `AnalysisOutput`, `SkinFeatureVector` from `src/lib/contracts.ts`
- Produces:
  - `export class HybridZeroTrainingAnalyzer implements SkinAnalyzer` (combines 50% $S_{\text{hue}}$ + 50% $S_{\text{knn}}$ from `allShades.csv`, then fuses 60% image + 40% quiz)
  - `export class ColorScienceOnlyAnalyzer implements SkinAnalyzer`
  - `export function computeAnalysis(input: AnalyzeSkinRequest): AnalysisOutput`
  - `export function getPaletteForProfile(undertone: Undertone, monkLevel: MonkLevel): MakeupPalette`
  - `export function saveSession(data: AnalyzeSkinRequest): void` & `export function loadSession(): AnalyzeSkinRequest | null` & `export function clearSession(): void`

- [ ] **Step 1: Write the failing tests in `src/lib/scoring.test.ts`**

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/scoring.test.ts`
Expected: FAIL with module `./scoring` not found.

- [ ] **Step 3: Implement `src/lib/scoring.ts`, `src/lib/palettes.ts`, and `src/lib/storage.ts`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/scoring.test.ts`
Expected: PASS (5 passed).

- [ ] **Step 5: Commit**

```bash
git add src/lib/scoring.ts src/lib/palettes.ts src/lib/storage.ts src/lib/scoring.test.ts
git commit -m "feat(scoring): implement HybridZeroTrainingAnalyzer (Hue + k-NN + Quiz) and 9-bucket palettes"
```

---

### Task 5: Pre-trained Model / Remote API Adapter Layer (`src/lib/adapters/remoteApi.ts`)

**Files:**

- Create: `src/lib/adapters/remoteApi.ts`
- Test: `src/lib/adapters/remoteApi.test.ts`

**Interfaces:**

- Consumes: `SkinAnalyzer`, `ProductMatcher`, `AnalyzeSkinRequest`, `AnalysisOutput`, `FoundationMatch` from `src/lib/contracts.ts`
- Produces:
  - `export class RemoteApiAnalyzer implements SkinAnalyzer`
  - `export class RemoteCatalogMatcher implements ProductMatcher`
  - `export function createSkinAnalyzer(mode?: string, apiBaseUrl?: string): SkinAnalyzer`
  - `export function createProductMatcher(mode?: string, apiBaseUrl?: string): ProductMatcher`

- [ ] **Step 1: Write the failing tests in `src/lib/adapters/remoteApi.test.ts`**

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/adapters/remoteApi.test.ts`
Expected: FAIL with module `./remoteApi` not found.

- [ ] **Step 3: Implement `src/lib/adapters/remoteApi.ts`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/adapters/remoteApi.test.ts`
Expected: PASS (3 passed).

- [ ] **Step 5: Commit**

```bash
git add src/lib/adapters/remoteApi.ts src/lib/adapters/remoteApi.test.ts
git commit -m "feat(adapters): add RemoteApiAnalyzer, RemoteCatalogMatcher, and consent gate"
```

---

### Task 6: Bilingual UI & Self-Hosted Pre-trained MediaPipe Models (`src/pages/*`)

**Files:**

- Create: `public/404.html`, `scripts/download-model.ts` (downloads both `face_landmarker.task` and `selfie_multiclass_256x256.tflite` + WASM to `public/models/`)
- Create: `src/lib/i18n.tsx`, `src/lib/mediapipe.ts`
- Create: `src/pages/Home.tsx`, `src/pages/Analyze.tsx`, `src/pages/Result.tsx`, `src/pages/Method.tsx`, `src/pages/Privacy.tsx`
- Create: `src/App.tsx`, `src/main.tsx`, `src/index.css`, `.github/workflows/deploy.yml`

- [ ] **Step 1: Download self-hosted pre-trained MediaPipe models (`face_landmarker.task` & `selfie_multiclass_256x256.tflite`) to `public/models/`**

- [ ] **Step 2: Implement `src/lib/mediapipe.ts`, `src/lib/i18n.tsx`, and the 5 routes (`Home`, `Analyze`, `Result`, `Method`, `Privacy`)**

- [ ] **Step 3: Verify production build and all unit tests**

Run: `npm test -- --run && npm run build`
Expected: All tests PASS and `dist/` builds cleanly with zero TypeScript errors.

- [ ] **Step 4: Commit**

```bash
git add public/ scripts/download-model.ts src/ .github/workflows/deploy.yml
git commit -m "feat(ui): complete bilingual ToneMatch web app with dual pre-trained MediaPipe models"
```

---

### Task 7: Zero-Training Analyzer Benchmark & Lighting Evaluation (`scripts/benchmark-analyzers.ts`)

**Files:**

- Create: `scripts/benchmark-analyzers.ts`
- Create: `docs/evaluation-report.md` (generated benchmark tables)

**Interfaces:**

- Consumes: `ColorScienceOnlyAnalyzer`, `HybridZeroTrainingAnalyzer` from `src/lib/scoring.ts`; `computeKnnUndertoneScore` from `src/lib/shades.ts`; `ScleraShadesOfGrayWB`, `filterAndAggregateRois`, `buildSkinFeatureVector` from `src/lib/vision.ts`
- Produces: Markdown evaluation tables in `docs/evaluation-report.md` comparing:
  1. **WB Off vs WB On (`Sclera + Clamped Shades-of-Gray`)** across 4 lighting conditions and all 10 Monk Skin Tone levels.
  2. **Pure Color Science ($h\_{ab}$ only) vs Hybrid Zero-Training ($h\_{ab}$ + `allShades.csv` Weighted k-NN)** on labeled cosmetic swatches and lighting shifts.

- [ ] **Step 1: Implement `scripts/benchmark-analyzers.ts`**

- [ ] **Step 2: Run the benchmark harness and verify targets**

Run: `npx tsx scripts/benchmark-analyzers.ts`
Expected: Generates `docs/evaluation-report.md` verifying Monk $\pm 1$ stability $\ge 75\%$ and undertone stability $\ge 70\%$ across Light (Monk 1–3), Medium (Monk 4–7), and Deep (Monk 8–10) groups.

- [ ] **Step 3: Commit**

```bash
git add scripts/benchmark-analyzers.ts docs/evaluation-report.md
git commit -m "docs(eval): add zero-training analyzer benchmark and lighting robustness report"
```
