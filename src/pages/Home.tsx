import { useState, type JSX } from 'react';
import { Link } from 'react-router';
import { MONK_SCALE } from '../lib/color';
import { useI18n } from '../lib/i18n';
import { LiquidEther } from '../components/LiquidEther';
import { TiltCard } from '../components/TiltCard';
import { AmbientGlow } from '../components/AmbientGlow';
import { StudioIcon } from '../components/icons/StudioIcons';

export function Home(): JSX.Element {
  const { t } = useI18n();
  const [activeMonk, setActiveMonk] = useState(4);
  const [enableFluid, setEnableFluid] = useState(true);

  const activeSkinHex = MONK_SCALE[activeMonk - 1]?.hex || '#eadaba';
  const fluidColors = [activeSkinHex, '#D47A72', '#FAF9F6'];

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* Immersive Living Hero Section */}
      <section className="relative overflow-hidden rounded-[2.5rem] border border-white/90 bg-gradient-to-br from-pearl-50 via-white to-rose-quartz-50/50 p-6 sm:p-12 md:p-16 shadow-studio">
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
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-rose-quartz-200/45 blur-3xl animate-orbital-drift" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-80 w-80 rounded-full bg-sage-100/55 blur-3xl animate-orbital-drift" />

        {/* Discreet Corner Fluid Toggle */}
        <div className="relative z-10 flex items-center justify-end sm:justify-between mb-4 sm:mb-0">
          <div className="hidden sm:inline-flex items-center gap-2 rounded-full chiseled-glass px-4 py-1.5 text-xs font-medium text-obsidian-800 shadow-2xs">
            <StudioIcon name="shield" className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {t(
                'ประมวลผลบนเครื่องของคุณ 100% — ไร้การอัปโหลดภาพ',
                '100% In-Browser Privacy — Zero Server Upload'
              )}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setEnableFluid(!enableFluid)}
            className="inline-flex items-center gap-1.5 rounded-full chiseled-glass px-3 py-1 text-[11px] font-mono-telemetry text-obsidian-600 hover:text-obsidian-900 transition cursor-pointer"
            title="Toggle Living Fluid Dynamics"
          >
            <span
              className={`h-2 w-2 rounded-full ${enableFluid ? 'bg-emerald-500' : 'bg-obsidian-400'}`}
            />
            <span>
              {enableFluid ? t('Fluid: เปิด', 'Fluid: ON') : t('Fluid: ปิด', 'Fluid: OFF')}
            </span>
          </button>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6 sm:mt-6">
          {/* Mobile Privacy Badge */}
          <div className="inline-flex sm:hidden items-center gap-2 rounded-full chiseled-glass px-3.5 py-1 text-[11px] font-medium text-obsidian-800 shadow-2xs">
            <StudioIcon name="shield" className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {t('ปลอดภัยบนเครื่อง 100%', '100% In-Browser Privacy')}
            </span>
          </div>

          {/* Floating Frosted Glass Hero Card */}
          <div className="glass-card animate-atelier-step rounded-3xl p-7 sm:p-12 space-y-7 shadow-glass-float">
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2 text-obsidian-600 font-serif italic text-sm">
                <span>Atelier de Colorimétrie</span>
                <span className="text-atelier-gold font-normal">/</span>
                <span>Precision Optical Studio</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-obsidian-950 leading-[1.06]">
                {t(
                  'ค้นพบอันเดอร์โทนและเฉดรองพื้นที่แท้จริงของคุณ',
                  'Discover Your True Skin Undertone & Exact Shades'
                )}
              </h1>
              <p className="text-sm sm:text-base text-obsidian-700 leading-relaxed max-w-[60ch] mx-auto font-normal">
                {t(
                  'สตูดิโอวิทยาศาสตร์สีผิวส่วนบุคคล ผสาน MediaPipe Face Landmarker, มาตรฐานสี CIELAB D65 และฐานข้อมูลรองพื้นจริงกว่า 6,779 เฉด พร้อมตัวกรองเคาน์เตอร์แบรนด์ในไทย',
                  'A private personal colorimetry studio. Powered by MediaPipe 478 face vision, CIELAB colorimetry, and 6,779+ real foundation shades with Thailand retail availability.'
                )}
              </p>
            </div>

            {/* Clear Primary CTA Spotlight + Subdued Secondary Option */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link
                to="/analyze"
                className="btn-atelier-primary btn-atelier-ready-pulse group w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-full px-9 py-4 text-sm font-semibold tracking-wide cursor-pointer"
              >
                <StudioIcon name="sparkles" className="w-4 h-4 text-atelier-gold" />
                <span>{t('เริ่มการวิเคราะห์สีผิว', 'Start Shade Analysis')}</span>
              </Link>
              <Link
                to="/analyze?mode=manual"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-obsidian-200 bg-white/80 px-5 py-3 text-xs font-medium text-obsidian-700 transition-all duration-200 hover:border-obsidian-900 hover:text-obsidian-950 hover:bg-white active:scale-[0.98] cursor-pointer"
              >
                <StudioIcon name="palette" className="w-3.5 h-3.5 text-obsidian-600" />
                <span>{t('หรือเลือกเฉดผิวจาก Monk Scale', 'Or pick Monk Scale manually')}</span>
              </Link>
            </div>

            {/* Micro Stats Bar with Hairline Dividers */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-5 text-xs text-obsidian-600 border-t border-pearl-200/80 font-mono-telemetry">
              <div className="flex items-center gap-2 pr-4 sm:border-r sm:border-pearl-300">
                <span className="font-bold text-obsidian-950">6,779+</span>
                <span>{t('เฉดสีรองพื้นจริง', 'Real Shades')}</span>
              </div>
              <div className="flex items-center gap-2 pr-4 sm:border-r sm:border-pearl-300">
                <span className="font-bold text-obsidian-950">10 Levels</span>
                <span>{t('Monk Skin Tone Scale', 'Monk Scale')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-emerald-600">Client-Side AI</span>
                <span>{t('ประมวลผลบนเครื่อง', 'Zero Server')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Monk Skin Tone Palette Showcase */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-obsidian-900 tracking-tight">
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
          <div className="flex items-center gap-2.5 self-start sm:self-auto rounded-full border border-obsidian-200/80 bg-white/90 px-4 py-1.5 text-xs shadow-2xs backdrop-blur-md">
            <span
              className="h-3.5 w-3.5 rounded-full border border-black/15 shadow-2xs"
              style={{ backgroundColor: activeSkinHex }}
            />
            <span className="font-mono-telemetry font-bold text-obsidian-900">
              MST {activeMonk}
            </span>
            <span className="text-obsidian-300 font-light">/</span>
            <Link
              to={`/analyze?mode=manual&mst=${activeMonk}`}
              className="font-serif font-bold text-atelier-gold hover:text-obsidian-950 transition whitespace-nowrap"
            >
              {t('เลือกเฉดนี้วิเคราะห์', 'Analyze with this shade')}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-5 md:grid-cols-10 gap-2.5 sm:gap-3">
          {MONK_SCALE.map((m) => {
            const isSelected = activeMonk === m.level;
            return (
              <button
                key={m.level}
                type="button"
                onClick={() => setActiveMonk(m.level)}
                className={`group relative rounded-2xl p-2.5 text-center transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'animate-swatch-pop border-2 border-obsidian-900 bg-white shadow-studio'
                    : 'border border-obsidian-200/80 bg-white/85 hover:border-obsidian-400 hover:bg-white'
                }`}
              >
                <div
                  className="h-14 sm:h-16 w-full rounded-xl border border-black/10 shadow-2xs transition-transform duration-200 group-hover:scale-[0.98]"
                  style={{ backgroundColor: m.hex }}
                />
                <div className="mt-2 text-xs font-mono-telemetry font-bold text-obsidian-900">
                  MST {m.level}
                </div>
                <div className="text-[10px] text-obsidian-400 font-mono-telemetry">{m.hex}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editorial Value Pillars with 3D Tilt Cards */}
      <section className="grid md:grid-cols-3 gap-6">
        <TiltCard maxTilt={6}>
          <AmbientGlow
            color="rgba(16, 185, 129, 0.08)"
            className="h-full rounded-3xl chiseled-glass p-7 space-y-4 shadow-studio hover:shadow-studio-hover transition-all"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100/60 text-emerald-800">
              <StudioIcon name="camera" className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-obsidian-900">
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
            color="rgba(197, 160, 89, 0.12)"
            className="h-full rounded-3xl chiseled-glass p-7 space-y-4 shadow-studio hover:shadow-studio-hover transition-all"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-atelier-gold/15 text-atelier-gold">
              <StudioIcon name="lux" className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-obsidian-900">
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
            className="h-full rounded-3xl chiseled-glass p-7 space-y-4 shadow-studio hover:shadow-studio-hover transition-all"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-quartz-100 text-rose-quartz-700">
              <StudioIcon name="palette" className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-obsidian-900">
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

      {/* Luxury Invitation Banner */}
      <section className="rounded-3xl chiseled-glass p-8 sm:p-12 text-center space-y-4 shadow-studio">
        <h2 className="font-serif text-3xl sm:text-5xl font-bold text-obsidian-900 tracking-tight">
          {t('พร้อมค้นหาเฉดสีที่เป็นตัวคุณแล้วหรือยัง?', 'Ready to Discover Your True Color Match?')}
        </h2>
        <p className="text-xs sm:text-sm text-obsidian-600 max-w-lg mx-auto leading-relaxed">
          {t(
            'ใช้เวลาไม่ถึง 1 นาที ประมวลผลบนเครื่องของคุณทันที ไม่ต้องสมัครสมาชิก ไม่มีการเก็บภาพใบหน้า',
            'Takes under 1 minute. Free, private, and fully processed in your web browser.'
          )}
        </p>
        <div className="pt-2">
          <Link
            to="/analyze"
            className="btn-atelier-primary inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 text-xs tracking-wide font-semibold cursor-pointer"
          >
            <StudioIcon name="sparkles" className="w-4 h-4 text-atelier-gold" />
            <span>{t('เข้าสู่สตูดิโอวิเคราะห์สีผิว', 'Enter Shade Studio')}</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
