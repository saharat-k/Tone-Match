# ToneMatch — Agent Developer & Legal Guidelines

ข้อกำหนดและข้อจำกัดทางกฎหมายที่ AI Agent และผู้พัฒนาทุกคนต้องปฏิบัติตามอย่างเคร่งครัด:

## 1. ข้อจำกัดด้านกฎหมายและลิขสิทธิ์ (Strict Legal & Attribution Constraints)

- **Monk Skin Tone Scale (CC BY 4.0):** ต้องคงการให้เครดิต Dr. Ellis Monk และ Google ไว้ในส่วนแสดงผลและเอกสารเสมอ ห้ามนำชื่อสเกลไปอ้างเป็นผลงานของตนเอง
- **The Pudding Database (MIT):** ต้องคงข้อความสัญญาอนุญาต MIT สำหรับชุดข้อมูล `allShades.csv`
- **เครื่องหมายการค้า (Trademark Nominative Fair Use):** ชื่อแบรนด์จริง (เช่น MAC, Fenty Beauty, Maybelline) มีไว้เพื่อระบุเฉดสีสินค้าเท่านั้น ห้ามเขียนข้อความในเชิงกล่าวอ้างการเป็นพันธมิตร ได้รับการรับรอง หรือโฆษณาเชิงพาณิชย์
- **PDPA & GDPR:** โครงงานนี้ปฏิบัติตามหลัก Data Minimization ห้ามเพิ่มโค้ดที่แอบเก็บภาพใบหน้า, ข้อมูลพิกเซลดิบ, หรือข้อมูลชีวมาตร (Biometrics) ขึ้นเซิร์ฟเวอร์โดยไม่ได้รับความยินยอมชัดเจนเด็ดขาด

## 2. ขอบเขตความเป็นส่วนตัวของระบบ (Privacy Anti-Goals)

- **Local-First Default:** ประมวลผล MediaPipe และคำนวณ CIELAB ในเบราว์เซอร์ 100%
- **ห้ามเก็บภาพลง Storage:** `sessionStorage` และ `localStorage` ห้ามมี Base64 หรือ Blob ของภาพใบหน้า ให้เก็บเฉพาะค่าตัวเลขผลลัพธ์ (`SkinFeatureVector`, `quizAnswers`) เท่านั้น
- **Remote-API Boundary:** ในกรณีเชื่อมต่อ Remote API (`RemoteApiAnalyzer`) ห้ามส่ง `skinPatchesBase64` หาก `userConsentGranted !== true`

## 3. มาตรฐานวิศวกรรมซอฟต์แวร์ (Engineering & Lifecycle Invariants)

- **Resource Cleanup:** คอมโพเนนต์ที่เรียกใช้งานกล้องหรือ Object URL ต้องมี `useEffect` cleanup hook สั่ง `.stop()` ทุก track และเรียก `URL.revokeObjectURL()` เสมอ
- **Pluggable Architecture:** หน้า UI ต้องเรียกผ่าน `SkinAnalyzer` และ `ProductMatcher` ใน `src/lib/contracts.ts` เท่านั้น ห้ามผูกตรรกะคำนวณเข้ากับ View ตรงๆ
- **Zero Bundle Bloat:** รักษา Route-level Code Splitting (`React.lazy`) ใน `App.tsx` เสมอ ห้ามนำเข้าโมดูลหนักแบบ Static ใน Root
