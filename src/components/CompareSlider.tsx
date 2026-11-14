import { useState, useRef, useCallback, useEffect, type CSSProperties } from 'react';

export interface CompareSliderProps {
  leftColor: string;
  rightColor: string;
  leftLabel?: string;
  rightLabel?: string;
  className?: string;
  style?: CSSProperties;
  initialPosition?: number;
}

export function CompareSlider({
  leftColor,
  rightColor,
  leftLabel = 'Skin Tone',
  rightLabel = 'Foundation Shade',
  className = '',
  style,
  initialPosition = 50,
}: CompareSliderProps) {
  const [position, setPosition] = useState(initialPosition);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDragging = useRef(false);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0) return;
    const offsetX = clientX - rect.left;
    const clamped = Math.max(0, Math.min(100, (offsetX / rect.width) * 100));
    setPosition(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignored for synthetic environments
    }
  };

  useEffect(() => {
    const handleGlobalUp = () => {
      isDragging.current = false;
    };
    window.addEventListener('pointerup', handleGlobalUp);
    return () => window.removeEventListener('pointerup', handleGlobalUp);
  }, []);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Color Comparison Slider"
      className={`relative select-none overflow-hidden rounded-2xl border border-white/80 shadow-studio ${className}`}
      style={{ touchAction: 'none', minHeight: '160px', ...style }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Right Side (Foundation Shade) */}
      <div
        className="absolute inset-0 flex flex-col justify-end p-4 transition-colors"
        style={{ backgroundColor: rightColor }}
      >
        {/* Velvety Emulsion Foundation Texture Pattern */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none mix-blend-soft-light"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.4) 1px, transparent 1px)`,
            backgroundSize: '12px 12px',
          }}
        />
        <span className="self-end rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md">
          {rightLabel}
        </span>
      </div>

      {/* Left Side (Skin Tone) clipped */}
      <div
        className="absolute inset-0 flex flex-col justify-end p-4 transition-colors overflow-hidden"
        style={{
          backgroundColor: leftColor,
          clipPath: `inset(0 ${100 - position}% 0 0)`,
        }}
      >
        {/* Macro Skin Texture Simulation Layer */}
        <div
          className="macro-skin-texture absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, rgba(0,0,0,0.3) 1px, transparent 1px)`,
            backgroundSize: '8px 8px',
          }}
        />
        <span className="self-start rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md">
          {leftLabel}
        </span>
      </div>

      {/* Draggable Divider Handle */}
      <div
        role="slider"
        aria-valuenow={Math.round(position)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Split-screen compare divider"
        tabIndex={0}
        className="absolute top-0 bottom-0 z-20 flex w-1 -translate-x-1/2 cursor-ew-resize items-center justify-center bg-white shadow-lg"
        style={{ left: `${position}%` }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setPosition((p) => Math.max(0, p - 5));
          if (e.key === 'ArrowRight') setPosition((p) => Math.min(100, p + 5));
        }}
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-white/95 text-obsidian-900 shadow-studio ring-1 ring-atelier-gold/40 backdrop-blur-md transition-transform hover:scale-110 active:scale-95">
          <svg
            className="h-3.5 w-3.5 text-obsidian-800"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <svg
            className="h-3.5 w-3.5 -ml-1.5 text-obsidian-800"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </div>
    </div>
  );
}
