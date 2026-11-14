import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { BeautyPassportCard } from './BeautyPassportCard';
import type { AnalysisOutput, FoundationMatch } from '../lib/contracts';

describe('BeautyPassportCard component', () => {
  const mockAnalysis: AnalysisOutput = {
    skinLab: { L: 62.5, a: 14.2, b: 18.5 },
    monkLevel: 4,
    undertone: 'warm',
    confidence: 'high',
    itaAngle: 28.4,
    sImg: 0.8,
    sQuiz: 0.7,
    sTotal: 0.76,
    hasConflict: false,
    modelId: 'client-hybrid-knn',
  };

  const mockTopMatch: FoundationMatch = {
    shade: {
      id: 'nars-punjab',
      brand: 'NARS',
      product: 'Light Reflecting Foundation',
      name: 'Punjab',
      specific: 'Medium 1',
      hex: '#e2ba93',
      lab: { L: 62.0, a: 13.9, b: 18.2 },
      undertone: 'warm',
      monkLevel: 4,
      availableInTH: true,
      url: 'https://example.com',
    },
    deltaE: 1.2,
    deltaEEff: 1.2,
    matchPercent: 98,
  };

  it('renders beauty passport card with MST, Undertone, and Top Match', () => {
    const html = renderToString(
      <BeautyPassportCard analysis={mockAnalysis} topMatch={mockTopMatch} />
    );
    expect(html).toContain('beauty-passport-card');
    expect(html).toContain('MST 4');
    expect(html).toContain('WARM');
    expect(html).toContain('Punjab');
    expect(html).toContain('NARS');
  });

  it('renders export story button trigger', () => {
    const html = renderToString(
      <BeautyPassportCard analysis={mockAnalysis} topMatch={mockTopMatch} />
    );
    expect(html).toContain('export-story-btn');
  });
});
