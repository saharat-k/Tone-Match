import { describe, it, expect } from 'vitest';
import { exportBeautyPassportToPng } from './exportCard';
import type { AnalysisOutput, FoundationMatch } from './contracts';

describe('exportBeautyPassportToPng utility', () => {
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

  it('is a function returning a Promise string data URL or empty string in non-browser env', async () => {
    expect(typeof exportBeautyPassportToPng).toBe('function');
    const result = await exportBeautyPassportToPng(mockAnalysis, mockTopMatch, 'th');
    expect(typeof result).toBe('string');
  });
});
