import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MaterialSwatchPlate } from './MaterialSwatchPlate';

describe('MaterialSwatchPlate component', () => {
  it('renders label and sublabel correctly', () => {
    const html = renderToString(
      <MaterialSwatchPlate
        type="gold"
        label="24K Yellow Gold"
        sublabel="Warm Radiance"
        selected={false}
        onClick={() => {}}
      />
    );
    expect(html).toContain('24K Yellow Gold');
    expect(html).toContain('Warm Radiance');
    expect(html).toContain('swatch-plate');
  });

  it('renders active selected state attributes with swatch pop feedback', () => {
    const html = renderToString(
      <MaterialSwatchPlate
        type="silver"
        label="Sterling Silver"
        selected={true}
        onClick={() => {}}
      />
    );
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('border-obsidian-900');
    expect(html).toContain('animate-swatch-pop');
  });

  it('renders correctly for different material types', () => {
    const types = [
      'gold',
      'silver',
      'vein-warm',
      'vein-cool',
      'silk-cream',
      'cotton-white',
      'peach-velvet',
      'berry-rose',
      'neutral',
    ] as const;

    types.forEach((type) => {
      const html = renderToString(
        <MaterialSwatchPlate
          type={type}
          label={`Test ${type}`}
          selected={false}
          onClick={() => {}}
        />
      );
      expect(html).toContain(`material-${type}`);
    });
  });
});
