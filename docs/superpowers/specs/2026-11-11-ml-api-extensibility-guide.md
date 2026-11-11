# แนวทางการออกแบบสถาปัตยกรรมแบบไม่ต้องเทรนโมเดลเอง (Zero-Training ML, Pre-trained Models & API Blueprint)

เอกสารฉบับนี้อธิบายโครงสร้างของระบบ **ToneMatch** ที่ออกแบบให้ **ไม่ต้องเทรนโมเดล Machine Learning เองเลย (100% Zero-Training)** โดยผสาน **โมเดลสำเร็จรูป (Pre-trained Models)** เข้ากับ **ฐานข้อมูลเฉดสีเครื่องสำอางจริง (`allShades.csv` + `Weighted k-NN`)** และแยกส่วนเชื่อมต่อ (`src/lib/contracts.ts`) ไว้ให้เสียบเปลี่ยนโมเดลสำเร็จรูปตัวอื่นหรือต่อ API ภายนอกได้ทันทีโดยไม่ต้องรื้อหน้าเว็บ (UI)

---

## 1. รายชื่อโมเดลสำเร็จรูป (Pre-trained Models) และฐานข้อมูลที่นำมาใช้ได้ทันทีโดยไม่ต้องเทรน

จากการสำรวจโมเดล Open Source บน Google MediaPipe และ Hugging Face ปัจจุบัน มีโมเดลที่เทรนเสร็จแล้วและนำมาเสียบใช้งานตามชั้นต่าง ๆ ของระบบได้ทันทีดังนี้:

| ลำดับ                             | ชื่อโมเดลสำเร็จรูป / ฐานข้อมูล                                      | ผู้พัฒนา / สัญญาอนุญาต                      | หน้าที่ในระบบ ToneMatch                                                                                                                                                                                         | รันที่ไหน                                                                  |
| -------------------------------- | ------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| **1 (ใช้เป็นค่าเริ่มต้น)**             | **MediaPipe `face_landmarker.task`**                          | Google (`Apache 2.0`)                  | ตรวจจับพิกัดใบหน้า 3 มิติ 478 จุด เพื่อหาตำแหน่ง **หน้าผาก แก้มซ้ายล่าง แก้มขวาล่าง คาง และตาขาว (Sclera)** อย่างแม่นยำ                                                                                                        | ในเบราว์เซอร์ (`@mediapipe/tasks-vision`)                                 |
| **2 (ใช้เป็นค่าเริ่มต้น)**             | **MediaPipe `selfie_multiclass_256x256.tflite`**              | Google (`Apache 2.0`)                  | โมเดล Neural Segmentation แยกทุกพิกเซลออกเป็น **6 คลาสอัตโนมัติ** (`0: พื้นหลัง`, `1: เส้นผม/หน้าม้า`, `2: ผิวกาย`, `3: ผิวหน้า`, `4: เสื้อผ้า`, `5: แว่นตา/เครื่องประดับ`) ช่วยตัดหน้าม้า ขาแว่น และเสื้อสีสดออกจากผิวหน้าโดยไม่ต้องเทรนเอง   | ในเบราว์เซอร์ (`@mediapipe/tasks-vision`)                                 |
| **3 (ใช้เป็นค่าเริ่มต้น)**             | **Zero-Training `Weighted k-NN` บน `allShades.csv`**          | The Pudding (`MIT License`, 6,816 เฉด) | นำเฉดรองพื้นที่มีป้ายกำกับ `warm / cool / neutral` จากแบรนด์จริงมาเป็นจุดอ้างอิงในปริภูมิสี CIELAB แล้วใช้ **Inverse-Distance Weighted k-NN ($k=15$)** คำนวณความน่าจะเป็นอันเดอร์โทนของผู้ใช้ควบคู่กับมุมสีศาสตร์ $h_{ab}$ โดยไม่ต้องเทรนโมเดล | ในเบราว์เซอร์ (`src/lib/scoring.ts`)                                      |
| **4 (ตัวเลือกเสียบเพิ่มในเบราว์เซอร์)** | **Hugging Face `jonathandinu/face-parsing`**                  | SegFormer-B5 (`CelebAMask-HQ`)         | แยกส่วนใบหน้าละเอียด **19 คลาส** (`1: skin`, `3: eye_g` แว่นตา, `11/12: ริมฝีปากบน-ล่าง`, `13: hair`, `18: cloth`) เหมาะสำหรับต่อยอดวิเคราะห์สีริมฝีปากจริงหรือทำ Virtual Try-On                                             | ในเบราว์เซอร์ผ่าน `@huggingface/transformers` (Transformers.js) หรือผ่าน API |
| **5 (ตัวเลือกเสียบผ่าน Python API)** | **Hugging Face `haic-hmgu/monk-skin-tone-prediction-swin-t`** | Helmholtz AI (`Swin-Transformer`)      | โมเดลคอมพิวเตอร์วิทัศน์สำเร็จรูปที่ทำนายค่าระดับ **Monk Skin Tone (1–10)** แบบต่อเนื่องพร้อมค่าความชัดเจนของภาพ                                                                                                               | เสียบหลัง `RemoteApiAnalyzer` (Python FastAPI / Hugging Face API)         |
| **6 (ตัวเลือกเสียบผ่าน Python API)** | **Hugging Face `jiwoonkim00/personal-color-classifier`**      | EfficientNet-B0 (`PyTorch / timm`)     | โมเดลสำเร็จรูปจำแนก **Personal Color 4 ฤดู** (`spring_warm`, `summer_cool`, `autumn_warm`, `winter_cool`) ซึ่งแปลงเป็น `warm / cool` ได้โดยตรง                                                                      | เสียบหลัง `RemoteApiAnalyzer` (Python FastAPI)                            |

---

## 2. ภาพรวมสถาปัตยกรรม 3 ชั้น (UI → Async Contracts → Zero-Training / Pre-trained Adapters)

หน้าเว็บ React ทุกหน้า (`/analyze`, `/result`) เรียกผ่าน **3 สัญญาการเชื่อมต่อแบบ Async (`src/lib/contracts.ts`)** เท่านั้น:

```mermaid
flowchart LR
  subgraph Client["1. ชั้นสกัดสัญญาณด้วย Pre-trained MediaPipe (ในเบราว์เซอร์)"]
    IMG["กล้อง / รูปถ่าย"] --> MP1["face_landmarker.task<br/>(478 จุด: หน้าผาก/แก้มล่าง/คาง/ตาขาว)"]
    IMG --> MP2["selfie_multiclass_256x256.tflite<br/>(ตัดหน้าม้า/แว่นตา/เสื้อผ้า เก็บเฉพาะ Face Skin)"]
    MP1 & MP2 --> WB["WhiteBalanceStrategy<br/>(Sclera + Background Shades-of-Gray)"]
    WB --> FV["SkinFeatureVector<br/>(CIELAB + ITA° + 18 ฟีเจอร์)"]
  end

  subgraph Seam["2. ชั้นวิเคราะห์อันเดอร์โทนและสีผิว (SkinAnalyzer)"]
    FV --> SA{"VITE_ANALYZER_MODE"}
    SA -->|local-hybrid (ค่าเริ่มต้น)| A1["HybridZeroTrainingAnalyzer<br/>(50% มุมสี h_ab + 50% Weighted k-NN จาก allShades.csv + แบบสอบถาม)"]
    SA -->|remote-api (ต่อยอด)| A2["RemoteApiAnalyzer<br/>(เชื่อม HF Pre-trained Swin-T / Personal Color / Gemini API)"]
  end

  subgraph Catalog["3. ชั้นจับคู่เครื่องสำอาง (ProductMatcher)"]
    A1 & A2 --> PM{"VITE_MATCHER_MODE"}
    PM -->|local-json (ค่าเริ่มต้น)| M1["StaticJsonMatcher<br/>(public/data/shades.json — 6,816 เฉด)"]
    PM -->|remote-api (ต่อยอด)| M2["RemoteCatalogMatcher<br/>(POST /v1/match-products)"]
  end
```

---

## 3. รายละเอียดอัลกอริทึม Zero-Training `Weighted k-NN` บนชุดข้อมูล `allShades.csv`

แทนที่จะต้องเก็บข้อมูลใบหน้าคนจริงมาเทรนโมเดลใหม่ เราใช้ความจริงที่ว่า **`allShades.csv` มีค่าสี `hex` ของรองพื้น 6,816 เฉดที่ผู้เชี่ยวชาญของแต่ละแบรนด์วัดและติดป้ายอันเดอร์โทนไว้แล้ว**:

1. **ตอนรันสคริปต์เตรียมข้อมูล (`scripts/build-shades.ts`):**
   - แปลงค่า `hex` ของรองพื้นทุกเฉดเป็นค่า $L^_, a^_, b^*$
   - คัดรองพื้นที่มีคำระบุอันเดอร์โทนชัดเจนในคำบรรยายของแบรนด์ (`warm/golden`, `cool/rosy`, `neutral` และกฎเฉพาะของ MAC `NC` = Warm, `NW` = Cool) ออกมาเป็น **คลังจุดอ้างอิง (Reference Manifold)**
   - คำนวณค่ามัธยฐานมุมสี $h_{\text{neutral}}(L^_)$ ของรองพื้นในแต่ละช่วงความสว่าง $L^_$ โดยอัตโนมัติ
2. **ตอนวิเคราะห์ผิวผู้ใช้จริงในเบราว์เซอร์ (`HybridZeroTrainingAnalyzer`):**
   - ค้นหารองพื้นอ้างอิงที่มีความสว่างใกล้เคียงผิวผู้ใช้ ($|\Delta L^*| \le 6.0$) และมีระยะห่างสี $\Delta E_{2000}$ น้อยที่สุดจำนวน **$k = 15$ เฉด**
   - คำนวณน้ำหนักโหวตแบบแปรผกผันกับระยะห่างกำลังสอง:
     $$w_i = \frac{1}{(\Delta E_{2000, i} + 0.5)^2}$$
   - คำนวณคะแนน $S_{\text{knn}} = \frac{\sum_{i \in \text{Warm}} w_i - \sum_{i \in \text{Cool}} w_i}{\sum_{i=1}^{k} w_i} \in [-1, +1]$
   - ผสานกับคะแนนมุมสีศาสตร์ $S_{\text{hue}} = \tanh((h_{ab} - h_{\text{neutral}}(L^*)) / 8.0)$ เป็นคะแนนภาพรวม:
     $$S_{\text{img}} = 0.5 \cdot S_{\text{hue}} + 0.5 \cdot S_{\text{knn}}$$
   - จากนั้นรวมกับคะแนนแบบสอบถาม 4 ข้อ: $S_{\text{total}} = 0.6 \cdot S_{\text{img}} + 0.4 \cdot S_{\text{quiz}}$

**ข้อดีสำหรับนำเสนออาจารย์:** อธิบายตามทฤษฎี Machine Learning ได้ชัดเจนว่าเป็น **Non-parametric Instance-Based Learning (Distance-Weighted $k$-Nearest Neighbors บนปริภูมิสีรับรู้ CIELAB ภายใต้เงื่อนไข CIEDE2000)** ร่วมกับ **Pre-trained Semantic Segmentation (`selfie_multiclass_256x256`)** โดยไม่ต้องเทรนโมเดลเองและไม่ต้องละเมิดความเป็นส่วนตัวของผู้ใช้

---

## 4. ตัวอย่างการเสียบโมเดล Pre-trained จาก Hugging Face ผ่าน Python FastAPI (เมื่อต้องการต่อยอดภายหลัง)

หากในอนาคตต้องการเชื่อมต่อโมเดลสำเร็จรูปจาก Hugging Face (เช่น `jiwoonkim00/personal-color-classifier` หรือ `haic-hmgu/monk-skin-tone-prediction-swin-t`) สามารถรันเซิร์ฟเวอร์ Python สั้น ๆ ตามสเปก `docs/api-contract.openapi.yaml` แล้วตั้งค่า `VITE_ANALYZER_MODE=remote-api` ได้ทันที:

```python
# ตัวอย่างการโหลด Pre-trained Model สำเร็จรูปจาก Hugging Face โดยไม่ต้องเทรนเอง
from fastapi import FastAPI
from transformers import pipeline

app = FastAPI(title="ToneMatch Pre-trained HF Bridge", version="1.0.0")

# โหลดโมเดลสำเร็จรูปจาก Hugging Face Hub อัตโนมัติเมื่อเปิดเซิร์ฟเวอร์
monk_classifier = pipeline("image-classification", model="haic-hmgu/monk-skin-tone-prediction-swin-t")

@app.get("/v1/health")
def health():
    return {
        "status": "ok",
        "analyzerModelVersion": "hf-pretrained-swin-t-v1",
        "catalogVersion": "2026.11"
    }
```
