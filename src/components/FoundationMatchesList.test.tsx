import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { I18nProvider } from '../lib/i18n';
import type { FoundationMatch } from '../lib/contracts';
import { FoundationMatchesList } from './FoundationMatchesList';

const sampleMatches: FoundationMatch[] = [
  {
    shade: {
      id: 'shade-1',
      brand: 'NARS',
      product: 'Light Reflecting Foundation',
      name: 'Punjab',
      specific: 'Medium 1',
      hex: '#D2A682',
      lab: { L: 72, a: 9, b: 22 },
      undertone: 'warm',
      monkLevel: 4,
      availableInTH: true,
      url: '',
    },
    deltaE: 1.42,
    deltaEEff: 1.42,
    matchPercent: 96,
  },
  {
    shade: {
      id: 'shade-2',
      brand: 'MAYBELLINE',
      product: 'Fit Me Matte',
      name: '220 Natural Beige',
      specific: '220',
      hex: '#C69774',
      lab: { L: 68, a: 10, b: 20 },
      undertone: 'neutral',
      monkLevel: 5,
      availableInTH: true,
      url: '',
    },
    deltaE: 2.35,
    deltaEEff: 2.35,
    matchPercent: 89,
  },
];

describe('FoundationMatchesList', () => {
  it('uses horizontal row stack in compact mode to avoid squeezed card overlaps', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(FoundationMatchesList, {
          matches: sampleMatches,
          thOnly: false,
          onToggleThOnly: () => {},
          selectedShadeId: 'shade-1',
          compact: true,
        })
      )
    );

    expect(html).toContain('flex flex-col gap-3');
    expect(html).not.toContain('lg:grid-cols-5');
    expect(html).toContain('⭐ Best Match');
    expect(html).toContain('กำลังเทียบ ✓');
    expect(html).toContain('คลิกเทียบสี');
  });

  it('uses multi-column grid with inline Best badge in full mode', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(FoundationMatchesList, {
          matches: sampleMatches,
          thOnly: false,
          onToggleThOnly: () => {},
          selectedShadeId: 'shade-1',
        })
      )
    );

    expect(html).toContain('lg:grid-cols-5');
    expect(html).toContain('⭐ Best');
    expect(html).not.toContain('-top-3');
  });
});
