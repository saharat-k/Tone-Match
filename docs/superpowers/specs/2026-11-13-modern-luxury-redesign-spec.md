# Modern Luxury Redesign Spec: ToneMatch Studio

## 1. Executive Summary & Aesthetic Direction
- **Archetype:** Modern Minimalist Tech-Beauty (Apple Design / Glossier / Byredo hybrid).
- **Core Mood:** Luminous Pearl & Soft Rose Quartz — ultra-clean, architectural whitespace, frosted glass surfaces (`backdrop-blur-xl`), crisp geometric typography, and delicate organic skin highlights.
- **Reference Standards:** Awwwards Site of the Day / FWA aesthetic benchmarks for luxury beauty & digital cosmetics.
- **Scope:** Full-system overhaul spanning Global Shell (`App.tsx`), Landing Showcase (`Home.tsx`), and the unified Side-by-Side Pro Lab (`Analyze.tsx` & `Result.tsx`).

---

## 2. Design System Tokens & Color Architecture

### 2.1 Color Tokens
- **Canvas Base:**
  - `var(--color-pearl-50)`: `#FCFCFD` (Pure luminous white)
  - `var(--color-pearl-100)`: `#F7F7FA` (Porcelain mist background)
  - `var(--color-pearl-200)`: `#EFEFF4` (Subtle divider gray)
- **Glass Surfaces:**
  - `glass-surface`: `rgba(255, 255, 255, 0.72)` with `backdrop-filter: blur(20px)` and border `rgba(255, 255, 255, 0.85)`
  - `glass-surface-hover`: `rgba(255, 255, 255, 0.88)`
  - `glass-card-subtle`: `rgba(247, 247, 250, 0.65)` with border `rgba(235, 230, 230, 0.6)`
- **Rose Quartz & Skin Accents:**
  - `var(--color-rose-quartz-50)`: `#FDF8F7`
  - `var(--color-rose-quartz-100)`: `#F9ECEB`
  - `var(--color-rose-quartz-400)`: `#E8928A`
  - `var(--color-rose-quartz-500)`: `#D47A72` (Primary Brand Accent)
  - `var(--color-rose-quartz-600)`: `#BA5E56`
- **Botanical / Herb Health Accent:**
  - `var(--color-sage-500)`: `#3E6B52` (Success / High-Confidence / Active states)
- **High-Contrast Typography Ink:**
  - `var(--color-obsidian-900)`: `#18181B` (Headings & Primary copy)
  - `var(--color-obsidian-700)`: `#3F3F46` (Secondary descriptive copy)
  - `var(--color-obsidian-400)`: `#71717A` (Muted captions & metadata)

### 2.2 Typography Scale
- **Display & Headlines:** `Plus Jakarta Sans` / `Outfit` (Geometric, clean tracking, balanced optical weights 600/700).
- **Body & Captions:** `Plus Jakarta Sans` paired with `Noto Sans Thai` for seamless English & Thai bilingual balance.
- **Line Length:** Capped at 68ch for effortless readability.

---

## 3. Award-Winning Interactive Experience & Animation Suite

1. **Ambient Living Canvas (LiquidEther):**
   - Immersive WebGL fluid simulation with Navier-Stokes physics in the Hero section.
   - Fluid dynamic colors: Rose Quartz (`#D47A72`), Luminous Pearl (`#F7EBE1`), and User's Monk Skin Tone.
   - Smooth pointer interaction with ambient auto-drift.

2. **Ambient Cursor Glow (Spotlight):**
   - Subtle radial gradient tracking cursor position over frosted glass cards (`radial-gradient(400px circle at x y, rgba(212,122,114,0.08), transparent 80%)`).

3. **3D Tilt & Glass Shimmer (`TiltCard`):**
   - Card container tilts smoothly on mouse hover based on normalized cursor coordinates ($r_x, r_y \in [-8^\circ, 8^\circ]$).
   - Dynamic specular glass highlight sweeps across the surface as the card moves.

4. **Interactive Drag-to-Compare Slider (`CompareSlider`):**
   - Split-curtain slider allowing users to visually slide between their sampled skin color and any matching foundation shade.

5. **Accessibility & Reduced Motion:**
   - Full support for `prefers-reduced-motion: reduce`. All heavy 3D transforms and fluid physics gracefully fallback to clean, high-performance static states.

---

## 4. Architectural Page Layouts

### 4.1 Global Navigation (`App.tsx`)
- Floating pill-style sticky header with glassmorphism.
- Micro-badge indicating real-time client-side privacy status.
- Language switcher pill (`🇹🇭 TH` / `🇬🇧 EN`) with tactile active transition.

### 4.2 Hero & Landing Page (`Home.tsx`)
- Centered floating glass hero card suspended above the living fluid canvas.
- Live interactive Monk Scale dial/slider previewing shades 1–10.
- Showcase section featuring 3D Tilt Cards for Privacy, Vision AI, and 6,779 Foundation DB.

### 4.3 Side-by-Side Pro Lab (`Analyze.tsx` & `Result.tsx`)
- Desktop: Split dual-pane workstation.
  - **Left Pane:** Camera viewfinder / File upload / Manual Monk picker + 4-Question Undertone Quiz.
  - **Right Pane:** Real-time Colorimetry metrics (Monk level, ITA°, Undertone), Drag-to-Compare slider, and live-filtered foundation matches with Thai counter tags.
- Mobile: Tabbed segmented control switching seamlessly between "Studio Input" and "Live Analysis Dossier".
