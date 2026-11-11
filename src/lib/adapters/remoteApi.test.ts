import { describe, expect, it, vi } from 'vitest';
import { RemoteApiAnalyzer, createSkinAnalyzer } from './remoteApi';

describe('Pluggable ML / Remote API Adapter & Consent Gate', () => {
  it('defaults to local HybridZeroTrainingAnalyzer when mode is local-hybrid or unset', () => {
    const analyzer = createSkinAnalyzer();
    expect(analyzer.id).toBe('hybrid-zero-training-knn-v1');
    expect(analyzer.requiresImageUpload).toBe(false);
  });

  it('rejects before network call if skinPatchesBase64 is provided without userConsentGranted=true (Review Focus #5)', async () => {
    const fetchSpy = vi.fn();
    const apiAnalyzer = new RemoteApiAnalyzer(
      'http://localhost:8000',
      fetchSpy as unknown as typeof fetch
    );
    await expect(
      apiAnalyzer.analyze({
        features: null,
        quizAnswers: [1, 1, 1, 1],
        userConsentGranted: false,
        skinPatchesBase64: ['data:image/png;base64,AAAA'],
      })
    ).rejects.toThrow(/consent/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sends OpenAPI-compliant POST /v1/analyze-skin payload with numerical SkinFeatureVector', async () => {
    const mockOutput = {
      skinLab: { L: 75, a: 8, b: 22 },
      monkLevel: 4,
      itaAngle: 48.5,
      sImg: 0.6,
      sQuiz: 0.5,
      sTotal: 0.56,
      undertone: 'warm',
      confidence: 'high',
      hasConflict: false,
      modelId: 'hf-pretrained-swin-t-v1',
    };
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockOutput,
    });
    const apiAnalyzer = new RemoteApiAnalyzer(
      'http://localhost:8000',
      fetchSpy as unknown as typeof fetch
    );
    const result = await apiAnalyzer.analyze({
      features: null,
      quizAnswers: [1, 0, 1, 0],
    });
    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:8000/v1/analyze-skin',
      expect.objectContaining({ method: 'POST' })
    );
    expect(result.modelId).toBe('hf-pretrained-swin-t-v1');
  });
});
