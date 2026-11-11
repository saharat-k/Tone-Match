import fs from 'node:fs';
import path from 'node:path';

const MODELS = [
  {
    name: 'face_landmarker.task',
    url: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
  },
  {
    name: 'selfie_multiclass_256x256.tflite',
    url: 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite',
  },
];

const MODELS_DIR = path.resolve('public/models');
const WASM_SRC_DIR = path.resolve('node_modules/@mediapipe/tasks-vision/wasm');
const WASM_DEST_DIR = path.resolve('public/models/wasm');

async function main() {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
  fs.mkdirSync(WASM_DEST_DIR, { recursive: true });

  if (fs.existsSync(WASM_SRC_DIR)) {
    for (const file of fs.readdirSync(WASM_SRC_DIR)) {
      fs.copyFileSync(path.join(WASM_SRC_DIR, file), path.join(WASM_DEST_DIR, file));
    }
    console.log(`Copied MediaPipe WASM runtime files to public/models/wasm/`);
  }

  for (const m of MODELS) {
    const dest = path.join(MODELS_DIR, m.name);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 10000) {
      console.log(
        `Already downloaded: ${m.name} (${(fs.statSync(dest).size / 1024 / 1024).toFixed(2)} MB)`
      );
      continue;
    }
    console.log(`Downloading ${m.name} from ${m.url} ...`);
    const res = await fetch(m.url);
    if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${m.name}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    console.log(`Saved ${m.name} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
