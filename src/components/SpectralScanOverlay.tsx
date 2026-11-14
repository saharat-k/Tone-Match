import type { JSX } from 'react';

export interface RoiBox {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SpectralScanOverlayProps {
  landmarks: { x: number; y: number }[] | null;
  rois: RoiBox[] | null;
  isScanning: boolean;
}

export function SpectralScanOverlay({
  landmarks,
  rois,
  isScanning,
}: SpectralScanOverlayProps): JSX.Element {
  return (
    <div className="spectral-overlay pointer-events-none absolute inset-0 overflow-hidden">
      {/* Animated Spectral Scanline */}
      {isScanning && (
        <div className="spectral-scanline animate-spectral-sweep absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_16px_rgba(52,211,153,0.9)]" />
      )}

      {/* SVG Canvas for Landmarks & Coordinate Net */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {landmarks && landmarks.length > 0 && (
          <g className="landmarks-layer opacity-60">
            {landmarks.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x * 100}
                cy={pt.y * 100}
                r="0.5"
                fill="#34d399"
                className="animate-pulse"
              />
            ))}
          </g>
        )}
      </svg>

      {/* Optical ROI Target Crosshairs */}
      {rois && rois.length > 0 && (
        <div className="absolute inset-0">
          {rois.map((roi) => {
            const left = `${roi.x * 100}%`;
            const top = `${roi.y * 100}%`;
            const width = `${roi.width * 100}%`;
            const height = `${roi.height * 100}%`;

            return (
              <div
                key={roi.name}
                className="absolute border border-emerald-400/80 rounded-md shadow-[0_0_8px_rgba(52,211,153,0.3)] transition-all duration-300"
                style={{ left, top, width, height }}
              >
                {/* Optical Corner Brackets */}
                <div className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-emerald-300" />
                <div className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-emerald-300" />
                <div className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-emerald-300" />
                <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-emerald-300" />

                {/* Sub-label tag */}
                <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-mono-telemetry text-emerald-300 backdrop-blur-xs">
                  {roi.name}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
