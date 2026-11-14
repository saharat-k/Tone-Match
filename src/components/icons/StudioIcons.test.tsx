import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StudioIcon, type StudioIconName } from './StudioIcons';

describe('StudioIcons component', () => {
  const iconNames: StudioIconName[] = [
    'camera',
    'sparkles',
    'shield',
    'palette',
    'lux',
    'sliders',
    'check',
    'close',
    'export',
    'share',
    'copy',
  ];

  it('renders all defined studio icons without error', () => {
    iconNames.forEach((name) => {
      const html = renderToString(<StudioIcon name={name} />);
      expect(html).toContain('<svg');
      expect(html).toContain('viewBox="0 0 24 24"');
      expect(html).toContain('fill="none"');
    });
  });

  it('applies custom className correctly', () => {
    const html = renderToString(<StudioIcon name="camera" className="w-6 h-6 text-rose-500" />);
    expect(html).toContain('class="w-6 h-6 text-rose-500"');
  });

  it('sets aria-hidden to true by default', () => {
    const html = renderToString(<StudioIcon name="shield" />);
    expect(html).toContain('aria-hidden="true"');
  });
});
