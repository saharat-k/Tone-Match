import { useState } from 'react';
import { Link } from 'react-router';
import { MONK_SCALE } from '../lib/color';
import { useI18n } from '../lib/i18n';
import { LiquidEther } from '../components/LiquidEther';
import { TiltCard } from '../components/TiltCard';
import { AmbientGlow } from '../components/AmbientGlow';

export function Home() {
  const { t } = useI18n();
  const [activeMonk, setActiveMonk] = useState(4);
  const [enableFluid, setEnableFluid] = useState(true);

  const activeSkinHex = MONK_SCALE[activeMonk - 1]?.hex || '#eadaba';
  const fluidColors = [activeSkinHex, '#D47A72', '#F7EBE1'];

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* Immersive Living Hero Section */}
      <section className="relative overflow-hidden rounded-[2.5rem] border border-white/90 bg-gradient-to-br from-rose-quartz-50 via-pearl-50 to-sage-50/60 p-6 sm:p-12 md:p-16 shadow-studio">
        {/* Dynamic WebGL Fluid Living Canvas Layer */}
        {enableFluid && (
          <div className="pointer-events-none absolute inset-0 opacity-25 overflow-hidden rounded-[2.5rem] transition-opacity duration-700">
            <LiquidEther
              colors={fluidColors}
              mouseForce={24}
              cursorSize={120}
              resolution={0.45}
              autoDemo={true}
              autoSpeed={0.35}
            />
          </div>
        )}

        {/* Ambient Studio Lighting Highlights */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-rose-quartz-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-80 w-80 rounded-full bg-sage-100/50 blur-3xl" />

        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-8">
          {/* Status Badges & Living Fluid Controller */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full glass-surface px-4 py-1.5 text-xs font-semibold text-obsidian-800 shadow-xs border border-white/90">
              <span className="flex h-2 w-2 rounded-full bg-sage-500 animate-pulse" />
              <span>
                {t(
                  'ประมวลผลบนเครื่องของคุณ 100% — ปลอดภัย ไร้การอัปโหลดภาพ',
                  '100% In-Browser Privacy — Zero Image Server Upload'
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setEnableFluid(!enableFluid)}
              className="inline-flex items-center gap-1.5 rounded-full glass-surface px-3 py-1 text-[11px] font-medium text-obsidian-700 hover:text-obsidian-900 hover:bg-white transition cursor-pointer"
              title="Toggle Living Fluid Dynamics"
            >
              <span
                className={enableFluid ? 'text-rose-quartz-500 font-bold' : 'text-obsidian-400'}
              >
                {enableFluid ? '✨' : '○'}
              </span>
              <span>
                {enableFluid
                  ? t('คลื่นสีผิวมีชีวิต: เปิด', 'Living Fluid: ON')
                  : t('คลื่นสีผิวมีชีวิต: ปิด', 'Living Fluid: OFF')}
              </span>
            </button>
          </div>

          {/* Floating Frosted Glass Hero Card */}
          <div className="glass-card rounded-3xl p-7 sm:p-10 space-y-6 shadow-glass-float">
            <div className="space-y-3">
              <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-obsidian-900 leading-[1.15]">
                {t(
                  'ค้นพบอันเดอร์โทนและเฉดรองพื้นที่แท้จริงของคุณ',
                  'Discover Your True Skin Undertone & Exact Shades'
                )}
              </h1>
              <p className="text-base sm:text-lg text-obsidian-700 leading-relaxed max-w-[62ch] mx-auto font-normal">
                {t(
                  'สตูดิโอวิทยาศาสตร์สีผิวส่วนบุคคล ผสาน MediaPipe Face Landmarker, มาตรฐานสี CIELAB D65 และฐานข้อมูลรองพื้นจริงกว่า 6,700 เฉด พร้อมตัวกรองเคาน์เตอร์แบรนด์ในไทย',
                  'A private personal colorimetry studio. Powered by MediaPipe 478 face vision, CIELAB colorimetry, and 6,700+ real foundation shades with Thailand retail availability.'
                )}
              </p>
            </div>

            {/* High-Impact CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <Link
                to="/analyze"
                className="group relative inline-flex items-center gap-2 rounded-full bg-obsidian-900 px-8 py-3.5 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:bg-obsidian-800 hover:shadow-xl active:scale-98 cursor-pointer"
              >
                <span>✨</span>
                <span>{t('เริ่มการวิเคราะห์สีผิว', 'Start Shade Analysis')}</span>
                <span className="transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </Link>
              <Link
                to="/analyze?mode=manual"
                className="inline-flex items-center gap-2 rounded-full border border-obsidian-200 bg-white px-6 py-3.5 text-sm font-semibold text-obsidian-900 shadow-xs transition-all duration-200 hover:border-obsidian-900 hover:bg-pearl-50 active:scale-98 cursor-pointer"
              >
                <span>🎨</span>
                <span>{t('เลือกเฉดผิวเองจาก Monk Scale', 'Manual Monk Picker')}</span>
              </Link>
            </div>

            {/* Micro Stats Bar */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-3 text-xs text-obsidian-500 border-t border-pearl-200/70">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-obsidian-900">6,779+</span>
                <span>{t('เฉดสีรองพื้นจริง', 'Real Shades')}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-obsidian-900">10 Levels</span>
                <span>{t('Monk Skin Tone Scale', 'Monk Scale')}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sage-600">Client-Side AI</span>
                <span>{t('ประมวลผลบนเครื่อง', 'Zero Server')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Monk Skin Tone Palette Showcase */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-obsidian-900 tracking-tight">
              {t(
                'ความเท่าเทียมทุกเฉดสีผิว: Monk Skin Tone Scale (1–10)',
                'Inclusive Spectrum: Monk Skin Tone Scale (1–10)'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-obsidian-500 max-w-[64ch]">
              {t(
                'สเกลวัดระดับความลึกสีผิว 10 ระดับมาตรฐาน Google ที่พัฒนาโดย Dr. Ellis Monk เพื่อความเป็นธรรมต่อทุกสีผิว ไม่ลำเอียงต่อผิวสองสีหรือผิวเข้ม',
                'Developed in partnership with Google and Dr. Ellis Monk to ensure unbiased representation across all skin tones.'
              )}
            </p>
          </div>
          <div className="flex items-center gap-2.5 self-start sm:self-auto rounded-full border border-obsidian-200 bg-white px-3.5 py-1.5 text-xs shadow-2xs">
            <span
              className="h-4 w-4 rounded-full border border-black/15"
              style={{ backgroundColor: activeSkinHex }}
            />
            <span className="font-bold text-obsidian-900">MST {activeMonk}</span>
            <Link
              to={`/analyze?mode=manual&mst=${activeMonk}`}
              className="font-semibold text-rose-quartz-700 hover:underline whitespace-nowrap"
            >
              {t('ใช้เฉดนี้วิเคราะห์ →', 'Use shade →')}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-5 md:grid-cols-10 gap-2 sm:gap-3">
          {MONK_SCALE.map((m) => {
            const isSelected = activeMonk === m.level;
            return (
              <button
                key={m.level}
                type="button"
                onClick={() => setActiveMonk(m.level)}
                className={`group relative rounded-2xl p-2.5 text-center transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-2 border-obsidian-900 bg-white ring-2 ring-rose-quartz-300 shadow-studio scale-105'
                    : 'border border-obsidian-200 bg-white/85 hover:border-obsidian-700 hover:bg-white'
                }`}
              >
                <div
                  className="h-14 sm:h-16 w-full rounded-xl border border-black/10 shadow-2xs transition-transform duration-200 group-hover:scale-98"
                  style={{ backgroundColor: m.hex }}
                />
                <div className="mt-2 text-xs font-bold text-obsidian-900">MST {m.level}</div>
                <div className="text-[10px] text-obsidian-400 font-mono">{m.hex}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editorial Value Pillars with 3D Tilt Cards */}
      <section className="grid md:grid-cols-3 gap-6">
        <TiltCard maxTilt={6}>
          <AmbientGlow
            color="rgba(62, 107, 82, 0.08)"
            className="h-full rounded-3xl glass-card p-7 space-y-4 shadow-studio hover:shadow-studio-hover transition-all"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-100 text-xl text-sage-600">
              👁️
            </div>
            <h3 className="font-display text-lg font-bold text-obsidian-900">
              {t('ตรวจจับใบหน้าและคัดแยกสิ่งบดบัง', 'Pre-trained Vision & ROI Extraction')}
            </h3>
            <p className="text-xs sm:text-sm text-obsidian-700 leading-relaxed">
              {t(
                'ใช้ MediaPipe Face Landmarker 478 จุด ร่วมกับ Multiclass Selfie Segmentation สกัดเฉพาะผิวหน้าผาก แก้ม และคาง ตัดผมหน้าม้า แว่นตา และกรองค่าสีที่ผิดปกติอัตโนมัติ',
                'Extracts 4 facial ROIs while rejecting bangs, glasses, and shadows using client-side MediaPipe landmarking.'
              )}
            </p>
          </AmbientGlow>
        </TiltCard>

        <TiltCard maxTilt={6}>
          <AmbientGlow
            color="rgba(212, 122, 114, 0.1)"
            className="h-full rounded-3xl glass-card p-7 space-y-4 shadow-studio hover:shadow-studio-hover transition-all"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-quartz-100 text-xl text-rose-quartz-600">
              🔬
            </div>
            <h3 className="font-display text-lg font-bold text-obsidian-900">
              {t('สมการสีศาสตร์มาตรฐานสากล', 'Colorimetry & Zero-Training k-NN')}
            </h3>
            <p className="text-xs sm:text-sm text-obsidian-700 leading-relaxed">
              {t(
                'คำนวณในปริภูมิสี CIELAB D65 และมุมสีผิว h_ab ปรับสมดุลแสงขาวด้วยตาขาวและ Shades-of-Gray พร้อมผสานผลลัพธ์กับแบบสอบถามอันเดอร์โทน 4 ข้อเพื่อความแม่นยำสูงสุด',
                'Measures skin tone in CIELAB D65 with sclera white balance, paired with a 4-question confirmation quiz.'
              )}
            </p>
          </AmbientGlow>
        </TiltCard>

        <TiltCard maxTilt={6}>
          <AmbientGlow
            color="rgba(212, 122, 114, 0.08)"
            className="h-full rounded-3xl glass-card p-7 space-y-4 shadow-studio hover:shadow-studio-hover transition-all"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pearl-200 text-xl text-obsidian-800">
              💄
            </div>
            <h3 className="font-display text-lg font-bold text-obsidian-900">
              {t('เฉดสินค้าจริงและตัวกรองเคาน์เตอร์ไทย', 'Real Product Database & Thai Counters')}
            </h3>
            <p className="text-xs sm:text-sm text-obsidian-700 leading-relaxed">
              {t(
                'จับคู่กับฐานข้อมูลรองพื้น 6,779 เฉดด้วยระยะรับรู้สี ΔE2000 พร้อมตัวกรองแบรนด์ที่มีจำหน่ายในไทย (EVEANDBOY, SEPHORA) และแนะนำพาเลทลิปสติก บลัชออน อายแชโดว์',
                'Matches against 6,779 real shades with perceptual ΔE2000 and Thai counter brand filters plus cosmetic color palettes.'
              )}
            </p>
          </AmbientGlow>
        </TiltCard>
      </section>

      {/* Gentle Luxury Invitation Banner */}
      <section className="rounded-3xl glass-card border border-rose-quartz-200 bg-gradient-to-r from-pearl-50 via-white to-rose-quartz-50/60 p-8 sm:p-12 text-center space-y-4 shadow-studio">
        <h2 className="font-display text-2xl sm:text-4xl font-bold text-obsidian-900">
          {t('พร้อมค้นหาเฉดสีที่เป็นตัวคุณแล้วหรือยัง?', 'Ready to Discover Your True Color Match?')}
        </h2>
        <p className="text-xs sm:text-sm text-obsidian-700 max-w-lg mx-auto leading-relaxed">
          {t(
            'ใช้เวลาไม่ถึง 1 นาที ประมวลผลบนเครื่องของคุณทันที ไม่ต้องสมัครสมาชิก ไม่มีการเก็บภาพใบหน้า',
            'Takes under 1 minute. Free, private, and fully processed in your web browser.'
          )}
        </p>
        <div className="pt-2">
          <Link
            to="/analyze"
            className="inline-flex items-center gap-2 rounded-full bg-obsidian-900 px-8 py-3.5 text-sm font-semibold text-white shadow-lg hover:bg-obsidian-800 transition-all duration-200 active:scale-98 cursor-pointer"
          >
            <span>✨</span>
            <span>{t('เข้าสู่สตูดิโอวิเคราะห์สีผิว', 'Enter Shade Studio')}</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
