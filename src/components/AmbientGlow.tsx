import { useState, useRef, useCallback, type ReactNode, type CSSProperties } from 'react';

export interface AmbientGlowProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  color?: string;
  size?: number;
}

export function AmbientGlow({
  children,
  className = '',
  style,
  color = 'rgba(212, 122, 114, 0.12)',
  size = 380,
}: AmbientGlowProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setCoords((prev) => ({ ...prev, active: false }));
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
      style={style}
    >
      {/* Subtle cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(${size}px circle at ${coords.x}px ${coords.y}px, ${color}, transparent 80%)`,
        }}
      />
      {children}
    </div>
  );
}
