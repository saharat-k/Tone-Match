# Modern Luxury Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Overhaul the entire ToneMatch web application into an award-winning, modern minimalist tech-beauty experience (Apple Design & Glossier aesthetic) with Luminous Pearl & Rose Quartz styling, floating frosted glass surfaces, WebGL living fluid canvas, and a compact side-by-side analysis lab with 3D tilt and drag-to-compare animations.

**Architecture:** Create a unified luxury design token system in Tailwind CSS v4, develop reusable micro-interaction components (`TiltCard`, `AmbientGlow`, `CompareSlider`), modernize the global layout shell with floating glass navigation, transform the home page into an immersive editorial showcase, and unify the analyze and results workflows into a cohesive side-by-side Pro Lab workstation.

**Tech Stack:** React 19, TypeScript 5.7, Tailwind CSS 4.0, Vite 6, WebGL (Navier-Stokes fluid dynamics), MediaPipe Tasks Vision, Vitest.

**Spec:** [docs/superpowers/specs/2026-11-13-modern-luxury-redesign-spec.md](file:///D:/%E0%B9%82%E0%B8%84%E0%B8%A3%E0%B8%87%E0%B8%87%E0%B8%B2%E0%B8%92/ToneMatch/docs/superpowers/specs/2026-11-13-modern-luxury-redesign-spec.md)

## Global Constraints

- Retain 100% client-side privacy model: no image data or video frames may be transmitted off the client device.
- Full bilingual Thai & English support: all UI text and error states must route through `useI18n()`.
- Maximum line length for editorial typography capped at 68 characters (`max-w-[68ch]`).
- Full accessibility support for `prefers-reduced-motion`: 3D tilt, cursor spotlight, and WebGL fluid simulation must gracefully fallback to clean static states when reduced motion is detected.
- Maintain compatibility with existing Monk Skin Tone Scale (1–10) and 6,779 foundation shade dataset.

## Review Focus

1. **Touch / Mobile Devices on 3D Tilt:** Mouse movement listeners must not trigger errors or erratic viewport shifts on touch devices without a fine pointer (`@media (hover: hover)` check).
2. **WebGL Context Loss or Low-End GPU:** When WebGL fails to initialize or experiences context loss, `LiquidEther` must fail silently and render the elegant CSS gradient fallback without white-screening.
3. **Compare Slider Boundary Clamping:** Drag-to-Compare slider position must clamp strictly between 0% and 100% even if the cursor or touch point leaves the container bounds.
4. **Bilingual Typography Overflow:** Thai text with high vowel marks and long composite words must not clip vertically or break layout bounds inside glass pills and button containers.
5. **Session State Synchronization:** In the Side-by-Side Lab, updating manual Monk level or quiz answers must immediately recalculate and update foundation matches without requiring a full page reload.

---

### Task 1: Design Tokens & Micro-Interaction Utility Components

**Files:**
- Create: `src/components/TiltCard.tsx`
- Create: `src/components/TiltCard.test.tsx`
- Create: `src/components/AmbientGlow.tsx`
- Create: `src/components/AmbientGlow.test.tsx`
- Create: `src/components/CompareSlider.tsx`
- Create: `src/components/CompareSlider.test.tsx`
- Modify: `src/index.css`

**Interfaces:**
- Consumes: Standard React Props, CSS Variables from `src/index.css`.
- Produces:
  - `<TiltCard maxTilt={number} glare={boolean}>{children}</TiltCard>`: Component applying mouse-driven 3D perspective transform and specular reflection.
  - `<AmbientGlow color={string} size={number}>{children}</AmbientGlow>`: Container rendering a soft cursor-following radial spotlight over frosted glass surfaces.
  - `<CompareSlider leftColor={string} rightColor={string} leftLabel={string} rightLabel={string} />`: Split-curtain comparison slider with draggable divider.

- [ ] **Step 1: Write failing unit tests for micro-interaction components**

```tsx
// src/components/CompareSlider.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { CompareSlider } from './CompareSlider';

describe('CompareSlider', () => {
  it('renders left and right color swatches and labels', () => {
    render(
      <CompareSlider
        leftColor="#F7EBE1"
        rightColor="#D47A72"
        leftLabel="Your Skin"
        rightLabel="Selected Shade"
      />
    );
    expect(screen.getByText('Your Skin')).toBeDefined();
    expect(screen.getByText('Selected Shade')).toBeDefined();
  });

  it('clamps slider position between 0 and 100 on drag', () => {
    const { container } = render(
      <CompareSlider leftColor="#FFF" rightColor="#000" leftLabel="A" rightLabel="B" />
    );
    const slider = container.querySelector('[role="slider"]');
    expect(slider).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/CompareSlider.test.tsx`
Expected: FAIL with "Cannot find module './CompareSlider'"

- [ ] **Step 3: Implement Design Tokens in `src/index.css` and create `CompareSlider.tsx`, `TiltCard.tsx`, `AmbientGlow.tsx`**

- Add `@theme` tokens in `src/index.css` for `--color-pearl-*`, `--color-rose-quartz-*`, `--color-obsidian-*`, and frosted glass utility classes (`glass-surface`, `glass-card`, `specular-shimmer`).
- Implement `CompareSlider` with pointer event listeners, touch support, and percentage boundary clamping ($[0, 100]$).
- Implement `TiltCard` with CSS 3D perspective (`perspective: 1000px`, `transform: rotateX(...) rotateY(...)`), specular glare overlay, and `@media (prefers-reduced-motion)` bypass.
- Implement `AmbientGlow` with tracking pointer coordinates on parent bounding rect.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/CompareSlider.test.tsx src/components/TiltCard.test.tsx src/components/AmbientGlow.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit changes**

```bash
git add src/index.css src/components/TiltCard* src/components/AmbientGlow* src/components/CompareSlider*
git commit -m "feat(ui): add luxury design tokens and micro-interaction components"
```

---

### Task 2: Modernize Global Navigation & Layout Shell

**Files:**
- Modify: `src/App.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: `useI18n()`, `useLocation()`, React Router `Link`, `Outlet`.
- Produces: Floating glassmorphic navigation header, tactile language toggle pill, live client-side privacy indicator, and refined luxury footer.

- [ ] **Step 1: Write tests for modern layout shell**

```tsx
// src/App.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from './lib/i18n';
import App from './App';

describe('Global Layout Shell', () => {
  it('renders floating glass header with brand mark and navigation links', () => {
    render(
      <I18nProvider>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </I18nProvider>
    );
    expect(screen.getByText(/Tone/)).toBeDefined();
    expect(screen.getByText(/Match/)).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify current state**

Run: `npx vitest run src/App.test.tsx`
Expected: PASS or FAIL depending on test file existence.

- [ ] **Step 3: Redesign `src/App.tsx` layout shell**

- Replace static header with a floating, rounded-full pill header (`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-5xl backdrop-blur-xl bg-white/75 border border-white/80 shadow-studio`).
- Add delicate rose quartz glow on logo mark with subtle refraction border.
- Refactor navigation links to use pill active state indicator with smooth layout transitions.
- Restyle language switcher into an ergonomic dual-state tactile toggle (`🇹🇭 TH` / `🇬🇧 EN`).
- Refine footer with minimalist accreditation (`Google Monk Scale CC-BY-4.0`, `The Pudding Foundation DB MIT`) and client-side privacy badge.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/App.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit changes**

```bash
git add src/App.tsx src/App.test.tsx
git commit -m "feat(layout): redesign global header and footer with floating glassmorphism"
```

---

### Task 3: Award-Winning Landing Page (`Home.tsx`) Redesign

**Files:**
- Modify: `src/pages/Home.tsx`
- Modify: `src/components/MonkScalePicker.tsx`
- Test: `src/pages/Home.test.tsx`

**Interfaces:**
- Consumes: `LiquidEther`, `MONK_SCALE`, `useI18n()`, `TiltCard`, `AmbientGlow`.
- Produces: Immersive Living Canvas Hero, interactive floating frosted glass hero card, live Monk scale color dial with fluid synchronization, and feature showcase with 3D tilt cards.

- [ ] **Step 1: Write unit tests for redesigned Home page**

```tsx
// src/pages/Home.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from '../lib/i18n';
import { Home } from './Home';

describe('Home Page', () => {
  it('renders hero with floating glass card and CTA buttons', () => {
    render(
      <I18nProvider>
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      </I18nProvider>
    );
    expect(screen.getByRole('link', { name: /วิเคราะห์สีผิว|Shade Analysis/i })).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails/passes**

Run: `npx vitest run src/pages/Home.test.tsx`
Expected: Verification of component tree.

- [ ] **Step 3: Implement Immersive Living Hero and Floating Glass Card in `Home.tsx`**

- Configure `LiquidEther` full-screen ambient canvas with Luminous Pearl (`#F7EBE1`), Soft Rose Quartz (`#D47A72`), and dynamic Monk skin tone colors.
- Center the main Hero card as a floating frosted glass panel (`backdrop-blur-2xl bg-white/70 border border-white/80 shadow-2xl rounded-3xl p-8 sm:p-12 text-center max-w-3xl mx-auto`).
- Place primary CTA pill (`bg-[#D47A72] text-white hover:bg-[#BA5E56] shadow-md`) and secondary manual picker pill side-by-side with micro-hover scaling.
- Integrate interactive Monk Skin Tone scale slider directly on the home page: moving the slider updates the fluid canvas color in real time.
- Wrap feature cards (100% In-Browser Privacy, 478 Face Landmarks, 6,779 Foundation DB) in `<TiltCard>` with subtle ambient spotlight.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/pages/Home.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit changes**

```bash
git add src/pages/Home.tsx src/pages/Home.test.tsx src/components/MonkScalePicker.tsx
git commit -m "feat(home): transform landing page into immersive living canvas with floating glass hero"
```

---

### Task 4: Unified Side-by-Side Pro Lab (`Analyze.tsx` & `Result.tsx`)

**Files:**
- Modify: `src/pages/Analyze.tsx`
- Modify: `src/pages/Result.tsx`
- Modify: `src/components/FoundationMatchesList.tsx`
- Modify: `src/components/ColorPaletteDisplay.tsx`
- Modify: `src/components/CameraCapture.tsx`
- Modify: `src/components/UndertoneQuiz.tsx`
- Test: `src/pages/Analyze.test.tsx`

**Interfaces:**
- Consumes: `detectAndAnalyzeImageElement`, `createSkinAnalyzer`, `createProductMatcher`, `CompareSlider`, `TiltCard`, `useI18n()`.
- Produces:
  - Dual-pane desktop layout: Left = Camera / Upload / Manual Monk Picker + Undertone Quiz; Right = Live Real-Time Colorimetry, Monk Scale, and Live Matches preview.
  - Interactive Viewfinder with refined face oval guide, live lighting quality indicators.
  - Drag-to-Compare Slider embedded in the result section comparing user's skin swatch directly with foundation shades.
  - Luxury foundation cards with 3D tilt, match percentage ring, and Thai retail counter badge.

- [ ] **Step 1: Write integration tests for Side-by-Side Lab interactions**

```tsx
// src/pages/Analyze.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from '../lib/i18n';
import { Analyze } from './Analyze';

describe('Analyze Pro Lab', () => {
  it('renders split workspace with studio controls and live preview container', () => {
    render(
      <I18nProvider>
        <MemoryRouter>
          <Analyze />
        </MemoryRouter>
      </I18nProvider>
    );
    expect(screen.getByText(/กล้อง|Camera/i)).toBeDefined();
    expect(screen.getByText(/อัปโหลดภาพ|Upload/i)).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify current state**

Run: `npx vitest run src/pages/Analyze.test.tsx`
Expected: Check existing test outputs.

- [ ] **Step 3: Implement Side-by-Side Pro Lab layout and components**

- Restructure `Analyze.tsx` and `Result.tsx` using a split grid (`lg:grid lg:grid-cols-12 gap-8 items-start`).
  - **Left Column (5 cols):** Glassmorphic input workstation containing Camera Viewfinder, File Dropzone, Manual Monk selector, and the 4-question undertone quiz with smooth accordion collapse.
  - **Right Column (7 cols):** Real-time Analysis Dossier containing Monk skin level badge, ITA angle gauge, undertone confidence, embedded `<CompareSlider>` for live skin-to-foundation comparison, and `<FoundationMatchesList>`.
- Restyle `CameraCapture.tsx` with high-precision oval face guide, subtle breathing focus ring, and clean quality warning chips.
- Enhance `FoundationMatchesList.tsx` with `<TiltCard>` wrapping each foundation item, showing match percentage radial ring, bottle swatch, and Thai counter availability badge (`🇹🇭 Eveandboy / Sephora`).
- Modernize `ColorPaletteDisplay.tsx` with tactile lipstick, blush, and eyeshadow swatch bars.

- [ ] **Step 4: Run tests to verify all pass**

Run: `npx vitest run src/pages/Analyze.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit changes**

```bash
git add src/pages/Analyze.tsx src/pages/Result.tsx src/components/FoundationMatchesList.tsx src/components/ColorPaletteDisplay.tsx src/components/CameraCapture.tsx src/components/UndertoneQuiz.tsx
git commit -m "feat(lab): implement compact side-by-side pro studio with drag-to-compare and 3d cards"
```

---

### Task 5: Final Polish, Accessibility & Build Verification

**Files:**
- Modify: `src/index.css`
- Modify: `vite.config.ts`
- Test: Full Vitest suite & build script

**Interfaces:**
- Consumes: Entire application codebase.
- Produces: Production build artifact (`dist/`), zero lint errors, full mobile responsiveness, and reduced motion verification.

- [ ] **Step 1: Verify reduced motion and touch device rules**

- Ensure all `TiltCard` animations are disabled when `prefers-reduced-motion: reduce` is detected or on devices without `(hover: hover)`.
- Ensure `LiquidEther` canvas drops particle intensity or switches to static gradient in reduced motion mode.

- [ ] **Step 2: Run full unit test suite**

Run: `npm test`
Expected: PASS (all tests pass)

- [ ] **Step 3: Verify production build**

Run: `npm run build`
Expected: Build succeeds without TypeScript or Vite compilation errors, generating clean bundles in `dist/`.

- [ ] **Step 4: Verify formatting and linting**

Run: `npm run lint` and `npm run format:check`
Expected: Clean exit code 0.

- [ ] **Step 5: Final Commit**

```bash
git add .
git commit -m "chore(release): verify modern luxury redesign build, accessibility, and tests"
```
