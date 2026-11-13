# LiquidEther Ethereal Fluid Ambient Studio & Component Integration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a production-grade, high-performance WebGL fluid simulation component (`LiquidEther.tsx`) and integrate it into ToneMatch's Hero and Personal Color Result studio, creating an award-winning, interactive ambient aesthetic with full lifecycle safety and zero memory leaks.

**Architecture:**
1. **Fluid Core Layer (`src/lib/fluid.ts` & `src/components/LiquidEther.tsx`):** WebGL2/WebGL1 Eulerian Navier-Stokes GPU fluid simulation (advection, divergence, pressure Poisson solver, gradient subtraction, and mouse impulse splatting) wrapped in an idiomatic React component with comprehensive prop controls (`colors`, `mouseForce`, `cursorSize`, `resolution`, `isViscous`, `viscous`, `autoDemo`, `autoSpeed`), `requestAnimationFrame` lifecycle management, and `prefers-reduced-motion` detection.
2. **Theme & Palette Harmonization:** Color converters and dynamic palette bindings connecting Monk Skin Tone levels (1–10) and personal undertones (Warm / Cool / Neutral) directly into the fluid dye simulation.
3. **Refractive Glassmorphic UI Integration (`Home.tsx` & `Result.tsx`):** Layering translucent cards (`backdrop-blur-xl`, `border-white/10`) over the living fluid canvas, creating an Awwwards-standard depth where fluid motion refracts and bleeds through cards in real-time.
4. **Ambient Studio Control:** Interactive toggle for users to switch presets or pause fluid animation for low-power/battery-saving mode.

**Tech Stack:** React 19, TypeScript 5.7, WebGL2 / GLSL shaders, Tailwind CSS v4, Vitest.

**Spec:**
- Component props specification from `LiquidEther` README
- `C:\Users\DELL\.gemini\antigravity\brain\1be584cb-0625-4db5-aa12-d109dc511f72\DESIGN_SPEC.md`
- `C:\Users\DELL\.gemini\antigravity\brain\1be584cb-0625-4db5-aa12-d109dc511f72\LIQUID_ETHER_DESIGN_GUIDE.md`

## Global Constraints

- Zero regression on existing 26 unit tests (`vitest run`).
- Route-level code splitting (`React.lazy`) in `App.tsx` preserved with no bundle bloat.
- Resource cleanup invariant: WebGL contexts, framebuffers, textures, and event listeners must be safely disposed on unmount.
- Local-first privacy: Fluid simulation runs 100% on client GPU/memory with zero data transmission.
- Full responsive support down to 360px mobile viewports.

## Review Focus

1. **WebGL Context Loss & Unmount Safety:** Component unmounting while fluid simulation is active must cancel animation frames and delete all WebGL textures without throwing memory leaks.
2. **Color Palette Dynamic Updating:** Changing `colors` prop (e.g. switching Monk shade or undertone) must update active fluid dye immediately without re-initializing the entire WebGL canvas.
3. **Low-spec / Fallback Graceful Degradation:** When WebGL is unavailable or fails, component renders a graceful CSS mesh gradient without crashing React.
4. **Reduced Motion Accessibility:** When `window.matchMedia('(prefers-reduced-motion: reduce)')` is active, auto-demo must freeze or run at minimal speed.
5. **Bundle Size & Lint Checks:** `npm run lint`, `npm run format:check`, `npm run test`, and `npm run build` must all pass with zero warnings/errors.

---

### Task 1: Color Helpers & Fluid Utilities (`src/lib/fluid.ts` & `src/lib/fluid.test.ts`)

**Files:**
- Create: `src/lib/fluid.ts`
- Create: `src/lib/fluid.test.ts`

**Interfaces:**
- Produces: `hexToRgb01(hex: string): [number, number, number]`, `getUndertoneFluidPalette(undertone: Undertone, monkLevel: MonkLevel): string[]`, `clamp(val: number, min: number, max: number): number`

- [ ] **Step 1: Write failing unit tests for fluid color utilities**
- [ ] **Step 2: Run test to verify failure**
- [ ] **Step 3: Implement fluid utility functions in `src/lib/fluid.ts`**
- [ ] **Step 4: Run test to verify it passes**
- [ ] **Step 5: Commit changes**

---

### Task 2: Build `LiquidEther` WebGL Component (`src/components/LiquidEther.tsx`)

**Files:**
- Create: `src/components/LiquidEther.tsx`
- Create: `src/components/LiquidEther.test.tsx`

**Interfaces:**
- Consumes: `hexToRgb01`, `clamp` from `src/lib/fluid.ts`
- Produces: `export function LiquidEther(props: LiquidEtherProps): React.JSX.Element`

- [ ] **Step 1: Write unit tests verifying component mount, props parsing, and cleanup**
- [ ] **Step 2: Run test to verify failure**
- [ ] **Step 3: Implement WebGL fluid shader engine and React wrapper in `src/components/LiquidEther.tsx`**
- [ ] **Step 4: Run test to verify it passes**
- [ ] **Step 5: Commit changes**

---

### Task 3: Integrate Ambient Fluid into `Home.tsx` Hero Section

**Files:**
- Modify: `src/pages/Home.tsx`

**Interfaces:**
- Consumes: `LiquidEther` from `../components/LiquidEther`, `MONK_SCALE` from `../lib/color`
- Produces: Dynamic fluid background harmonized with `activeMonk` shade and cosmetic hues

- [ ] **Step 1: Update `Home.tsx` to mount `LiquidEther` in the Hero with glassmorphic overlay**
- [ ] **Step 2: Bind `activeMonk` selection to dynamically shift fluid palette**
- [ ] **Step 3: Add subtle ambient fluid toggle button (Ambient Flow ON/OFF)**
- [ ] **Step 4: Verify in build and test**
- [ ] **Step 5: Commit changes**

---

### Task 4: Integrate Personalized Fluid Canvas into `Result.tsx`

**Files:**
- Modify: `src/pages/Result.tsx`

**Interfaces:**
- Consumes: `LiquidEther` from `../components/LiquidEther`, `getUndertoneFluidPalette` from `../lib/fluid`
- Produces: Ambient fluid background themed specifically to the user's analyzed undertone (Warm Golden / Cool Rosy / Neutral Sage)

- [ ] **Step 1: Update `Result.tsx` to feature personalized ambient fluid canvas**
- [ ] **Step 2: Verify undertone color palette mapping**
- [ ] **Step 3: Test and build**
- [ ] **Step 4: Commit changes**

---

### Task 5: Full Quality Verification Suite & Documentation

**Files:**
- Modify: `README.md`
- Run: `npm run format:check`, `npm run lint`, `npm run test`, `npm run build`

- [ ] **Step 1: Update `README.md` with LiquidEther ambient visual architecture**
- [ ] **Step 2: Run Prettier formatting and verify**
- [ ] **Step 3: Run ESLint and verify zero errors**
- [ ] **Step 4: Run full Vitest suite (26+ tests)**
- [ ] **Step 5: Run Vite production build and verify bundle sizes**
