<div align="center">

# 🎨 ToneMatch

**Privacy-First Cosmetic Undertone & Skin Tone Matcher powered by Client-Side Colorimetry & Pre-trained Vision Models**

[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MediaPipe](https://img.shields.io/badge/Google-MediaPipe-00796B?logo=google&logoColor=white)](https://developers.google.com/mediapipe)
[![Vitest](https://img.shields.io/badge/Vitest-3.x-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Monk Scale](<https://img.shields.io/badge/Scale-Monk%20Skin%20Tone%20(MST)-E07A5F>)](https://skintone.google/)

[🌟 Live Demo](#) · [📖 เอกสารวิธีการทางวิชาการ (Methodology)](#-methodology--academic-foundations) · [🚀 เริ่มต้นใช้งาน (Quick Start)](#-getting-started) · [🔒 นโยบายความเป็นส่วนตัว (Privacy)](#-privacy-by-design)

</div>

---

## 📌 บทนำ (Overview)

**ToneMatch** คือเว็บแอปพลิเคชันโอเพนซอร์สสองภาษา (ไทย/อังกฤษ) สำหรับวิเคราะห์ **ระดับความสว่างของผิว (Skin Depth)** ตามมาตรฐาน **Monk Skin Tone Scale (1–10)** และจำแนก **อันเดอร์โทน (Undertone: Warm / Cool / Neutral)** จากภาพถ่ายใบหน้าในเบราว์เซอร์ ร่วมกับแบบสอบถามยืนยันอันเดอร์โทน 4 ข้อ

ระบบนำผลลัพธ์ไปจับคู่กับ **เฉดสีรองพื้นจริง 6,779 เฉด** (จากชุดข้อมูล The Pudding Foundation Database) ด้วยอัลกอริทึม **Zero-Training Weighted k-NN** พร้อมตัวกรองแบรนด์ที่มีเคาน์เตอร์จำหน่ายในประเทศไทย และแนะนำพาเลทสีลิปสติก บลัชออน และอายแชโดว์ตามหลักทฤษฎีสีส่วนบุคคล (Personal Color Theory)

---

## ✨ คุณสมบัติเด่น (Key Features)

- 🔒 **Zero Server Image Upload (Privacy-by-Design):** ภาพถ่ายและวิดีโอจากกล้องเว็บแคมถูกประมวลผลบนหน่วยความจำของเบราว์เซอร์ (Client-side) ทั้งหมด ไม่มีการส่งภาพใบหน้าออกไปยังเซิร์ฟเวอร์ภายนอก
- 🎯 **Monk Skin Tone 10 ระดับ:** รองรับทุกเฉดสีผิวอย่างเท่าเทียมและเป็นธรรม โดยไม่ลำเอียงต่อผิวสองสีหรือผิวเข้ม
- 🔬 **4-ROI Skin Extraction & Outlier Rejection:** ใช้โมเดลสำเร็จรูป Google MediaPipe Face Landmarker (478 จุด) ร่วมกับ Multiclass Selfie Segmentation เพื่อคัดแยกผิวหน้าออกจากผมหน้าม้า แว่นตา และเสื้อผ้า พร้อมตัดจุดที่ $\Delta E_{2000} > 6.0$ ทิ้งอัตโนมัติ
- 💡 **Sclera + Clamped Shades-of-Gray White Balance:** ปรับสมดุลแสงขาวด้วยพิกเซลตาขาวและอัลกอริทึม Shades-of-Gray ($p=6$) พร้อมจำกัดเพดาน Gain ในช่วง $[0.88, 1.15]$ เพื่อรักษาสัญญาณอันเดอร์โทนไม่ให้ถูกทำลาย
- 💄 **Foundation Matching (6,779 Shades):** กรองด้วย Lightness Gate ($|\Delta L^*| \le 6.0$) และจัดอันดับด้วยระยะห่างการรับรู้สี $\Delta E_{2000}$ พร้อมคำนวณ Match% ตามหลัก Colorimetry
- 🇹🇭 **Thai Market Filter:** ตัวกรองค้นหาเฉพาะแบรนด์ที่มีเคาน์เตอร์และวางจำหน่ายในประเทศไทย (Eveandboy, Sephora TH, ห้างสรรพสินค้าชั้นนำ)
- 🌊 **LiquidEther Ambient Fluid Canvas:** ระบบจำลองของเหลวแบบเรียลไทม์ (WebGL Navier-Stokes Fluid Dynamics) ที่ผสานสีผิว Monk Scale และอันเดอร์โทนของผู้ใช้เข้ากับการเคลื่อนไหวของเมาส์และระบบ Auto-Driver ให้ประสบการณ์ความงามแบบมีชีวิตชีวา (Living Canvas)
- 🔌 **Pluggable Architecture:** สถาปัตยกรรมแบบ Decoupled แยกสัญญาเชื่อมต่อ (`SkinAnalyzer`, `ProductMatcher`, `WhiteBalanceStrategy`) รองรับการเชื่อมต่อไปยังโมเดล Hugging Face หรือ REST API ภายนอกได้ทันที

---

## 🏛️ สถาปัตยกรรมระบบ (Architecture)

```mermaid
flowchart TD
    subgraph Client [Browser Runtime Client-Side]
        UI[React 19 + Tailwind UI]
        Router[React Router 7 - HashRouter]

        subgraph VisionEngine [Computer Vision Layer]
            Cam[Camera / File Upload]
            MP_LM[MediaPipe Face Landmarker 478 pts]
            MP_SEG[MediaPipe Multiclass Segmenter]
            WB[Sclera + Clamped Shades-of-Gray WB]
            ROI[4-ROI Extraction & Outlier Filter]
        end

        subgraph CoreMath [Color Science & Analytics]
            CIELAB[sRGB -> Linear -> XYZ -> CIELAB D65]
            ITA[Individual Typology Angle ITA°]
            DE2000[CIEDE2000 Color Distance]
            KNN[Weighted k-NN Matcher k=15]
            Quiz[4-Question Undertone Quiz]
            Fusion[Score Fusion: 60% Image + 40% Quiz]
        end
    end

    subgraph DataAssets [Static Data Assets]
        ShadesDB[(public/data/shades.json 6,779 shades)]
        THBrands[(src/data/th-brands.json)]
    end

    Cam --> MP_LM & MP_SEG
    MP_LM & MP_SEG --> ROI
    ROI --> WB --> CIELAB
    CIELAB --> ITA & DE2000
    CIELAB --> KNN
    ShadesDB --> KNN
    KNN & Quiz --> Fusion
    Fusion --> UI
```

---

## 📐 ระเบียบวิธีและสมการสีศาสตร์ (Methodology & Academic Foundations)

### 1. Individual Typology Angle (ITA°)

ใช้วัดระดับความสว่างและความเข้มของเม็ดสีผิวในปริภูมิสี CIELAB:
$$\text{ITA}^\circ = \text{atan2}(L^* - 50, b^*) \times \frac{180}{\pi}$$
_(Chardon et al., 1991; Ly et al., 2020)_

### 2. CIEDE2000 Color Difference ($\Delta E_{2000}$)

คำนวณระยะห่างความแตกต่างของสีระหว่างสีผิวผู้ใช้กับเฉดสวอตช์รองพื้นตามมาตรฐานสากล CIE:
$$\Delta E_{00} = \sqrt{\left(\frac{\Delta L'}{k_L S_L}\right)^2 + \left(\frac{\Delta C'}{k_C S_C}\right)^2 + \left(\frac{\Delta H'}{k_H S_H}\right)^2 + R_T \left(\frac{\Delta C'}{k_C S_C}\right)\left(\frac{\Delta H'}{k_H S_H}\right)}$$
_(Sharma, Wu & Dalal, 2005)_

### 3. Perceptual Match Percentage

แปลงค่า $\Delta E_{2000}$ เป็นร้อยละความเข้ากันได้ของการมองเห็น:
$$\text{Match}\% = \text{round}\left(100 \times \exp\left(-\left(\frac{\Delta E_{2000}}{8.0}\right)^2\right)\right)$$

### 4. Zero-Training Hybrid Undertone Score ($S_{\text{total}}$)

ผสานสัญญาณภาพถ่าย (มุมสี $h_{ab}$ 50% + Weighted k-NN 50%) เข้ากับแบบสอบถามอันเดอร์โทน 4 ข้อในสัดส่วน 60:40:
$$S_{\text{total}} = 0.6 \cdot S_{\text{img}} + 0.4 \cdot S_{\text{quiz}}$$

- $S_{\text{total}} \ge +0.2 \implies \mathbf{Warm}$
- $S_{\text{total}} \le -0.2 \implies \mathbf{Cool}$
- $-0.2 < S_{\text{total}} < +0.2 \implies \mathbf{Neutral}$

---

## 🚀 เริ่มต้นใช้งาน (Getting Started)

### ความต้องการของระบบ (Prerequisites)

- **Node.js:** v20.x หรือ v22.x ขึ้นไป
- **npm:** v10.x ขึ้นไป

### ขั้นตอนการติดตั้งและรันในเครื่อง (Installation)

```bash
# 1. โคลนคลังโค้ด
git clone https://github.com/username/ToneMatch.git
cd ToneMatch

# 2. ติดตั้ง Dependencies
npm install

# 3. ดาวน์โหลดโมเดล MediaPipe และแปลงข้อมูลรองพื้น
npx tsx scripts/download-model.ts
npx tsx scripts/build-shades.ts

# 4. รัน Development Server
npm run dev
```

เปิดเบราว์เซอร์ไปที่ `http://localhost:5173`

---

## 🧪 การทดสอบและประเมินผล (Testing & Benchmarks)

```bash
# รันชุดการทดสอบ Unit Tests ทั้งหมด (Vitest)
npm test

# ทดสอบสมรรถนะความทนต่อสภาพแสง (Lighting Robustness Benchmark)
npm run benchmark

# ตรวจสอบ Typecheck และทดสอบ Production Build
npm run build
```

### สรุปผลการประเมิน (Lighting Robustness Benchmark)

| ระดับสีผิว (Monk Scale)  | $\Delta E_{2000}$ (WB Off) | $\Delta E_{2000}$ (WB On) | ความคงที่ Monk $\pm 1$ | ความแม่นยำอันเดอร์โทน (Hybrid) |
| --------------------- | -------------------------: | ------------------------: | -------------------: | --------------------------: |
| **Light (Monk 1–3)**  |                       7.77 |                  **7.24** |            **91.7%** |                   **72.2%** |
| **Medium (Monk 4–7)** |                       5.36 |                  **4.34** |            **87.5%** |                   **89.6%** |
| **Deep (Monk 8–10)**  |                       2.61 |                  **1.33** |           **100.0%** |                   **88.9%** |

_(ดูผลการประเมินฉบับสมบูรณ์ได้ใน [`docs/evaluation-report.md`](./docs/evaluation-report.md))_

---

## 📂 โครงสร้างโปรเจกต์ (Project Structure)

```text
ToneMatch/
├── .github/
│   ├── workflows/           # CI (Pull Requests) & Deploy (GitHub Pages)
│   ├── ISSUE_TEMPLATE/      # Bug Report & Feature Request templates
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/                    # OpenAPI Contract, Design Specs & Evaluation Report
├── public/
│   ├── data/                # Generated shades.json (6,779 foundation shades)
│   └── models/              # Pre-trained MediaPipe WASM & models
├── scripts/
│   ├── benchmark-analyzers.ts # Lighting test suite across Monk 1–10
│   ├── build-shades.ts      # CSV parser, deduplication & CIELAB conversion
│   ├── download-model.ts    # Model weights & WASM assets downloader
│   └── extract-features.ts  # Feature extraction pipeline demo
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── CameraCapture.tsx
│   │   ├── ColorPaletteDisplay.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── FoundationMatchesList.tsx
│   │   ├── MonkScalePicker.tsx
│   │   ├── OverrideMonkModal.tsx
│   │   ├── QualityWarningBanner.tsx
│   │   └── UndertoneQuiz.tsx
│   ├── lib/                 # Core domain math, adapters & services
│   │   ├── color.ts         # CIEDE2000, CIELAB, ITA°, Monk Scale
│   │   ├── contracts.ts     # Domain types & Pluggable interfaces
│   │   ├── scoring.ts       # Hybrid undertone score fusion
│   │   ├── shades.ts        # k-NN foundation matcher
│   │   ├── vision.ts        # White balance & ROI extraction
│   │   ├── mediapipe.ts     # Client-side MediaPipe runner
│   │   └── cleanup.ts       # Resource disposal & leak prevention
│   ├── pages/               # Route views (Home, Analyze, Result, Method, Privacy)
│   ├── App.tsx              # Code-split router configuration
│   └── main.tsx
├── .editorconfig
├── .prettierrc
├── eslint.config.js
├── LICENSE
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 📚 เอกสารอ้างอิงทางวิชาการ (Academic References)

1. **Ly, B. C. K., Dyer, E. B., Feig, J. L., Chien, A. L., & Del Bino, S. (2020).** Research Techniques Made Simple: Cutaneous Colorimetry: A Reliable Technique for Objective Skin Color Measurement. _Journal of Investigative Dermatology_, 140(1), 3–12.e1.
2. **Sharma, G., Wu, W., & Dalal, E. N. (2005).** The CIEDE2000 color-difference formula: Implementation notes, supplementary test data, and mathematical observations. _Color Research & Application_, 30(1), 21–30.
3. **Chardon, A., Cretois, I., & Hourseau, C. (1991).** Skin colour typology and suntanning pathways. _International Journal of Cosmetic Science_, 13(4), 191–208.
4. **Finlayson, G. D., & Trezzi, E. (2004).** Shades of gray and colour constancy. _Proc. IS&T/SID 12th Color Imaging Conference_, 37–41.

---

## 📄 ลิขสิทธิ์และสัญญาอนุญาต (License & Attributions)

- **Source Code:** เผยแพร่ภายใต้สัญญาอนุญาต [MIT License](./LICENSE)
- **Monk Skin Tone Scale:** พัฒนาโดย Dr. Ellis Monk และ Google เผยแพร่ภายใต้สัญญาอนุญาต [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://skintone.google/)
- **Foundation Database:** รวบรวมโดย _The Pudding (allShades.csv)_ ผ่านโครงการ TidyTuesday เผยแพร่ภายใต้สัญญาอนุญาต MIT
