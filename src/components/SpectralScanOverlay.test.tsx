import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { SpectralScanOverlay } from './SpectralScanOverlay';

describe('SpectralScanOverlay component', () => {
  const mockRois = [
    { name: 'Forehead', x: 0.45, y: 0.25, width: 0.1, height: 0.1 },
    { name: 'Left Cheek', x: 0.35, y: 0.55, width: 0.1, height: 0.1 },
    { name: 'Right Cheek', x: 0.65, y: 0.55, width: 0.1, height: 0.1 },
    { name: 'Chin', x: 0.5, y: 0.75, width: 0.08, height: 0.08 },
  ];

  const mockLandmarks = [
    { x: 0.5, y: 0.5 },
    { x: 0.4, y: 0.4 },
    { x: 0.6, y: 0.4 },
  ];

  it('renders scanline container with vertical spectral sweep animation when isScanning is true', () => {
    const html = renderToString(
      <SpectralScanOverlay landmarks={mockLandmarks} rois={mockRois} isScanning={true} />
    );
    expect(html).toContain('spectral-scanline');
    expect(html).toContain('animate-spectral-sweep');
  });

  it('renders optical ROI crosshairs for each sampled zone', () => {
    const html = renderToString(
      <SpectralScanOverlay landmarks={mockLandmarks} rois={mockRois} isScanning={false} />
    );
    expect(html).toContain('Forehead');
    expect(html).toContain('Left Cheek');
    expect(html).toContain('Right Cheek');
    expect(html).toContain('Chin');
  });

  it('handles null landmarks and null rois gracefully', () => {
    const html = renderToString(
      <SpectralScanOverlay landmarks={null} rois={null} isScanning={false} />
    );
    expect(html).toContain('spectral-overlay');
  });
});
