import type {
  AnalysisOutput,
  AnalyzeSkinRequest,
  FoundationMatch,
  Lab,
  ProductMatcher,
  SkinAnalyzer,
  Undertone,
} from '../contracts';
import { ColorScienceOnlyAnalyzer, HybridZeroTrainingAnalyzer } from '../scoring';
import { StaticJsonMatcher } from '../shades';

export class RemoteApiAnalyzer implements SkinAnalyzer {
  readonly id = 'remote-api-v1';
  readonly requiresImageUpload = false;
  private baseUrl: string;
  private fetchImpl: typeof fetch;

  constructor(baseUrl: string, fetchImpl: typeof fetch = fetch) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.fetchImpl = fetchImpl;
  }

  async analyze(req: AnalyzeSkinRequest): Promise<AnalysisOutput> {
    if (req.skinPatchesBase64 && req.skinPatchesBase64.length > 0 && !req.userConsentGranted) {
      throw new Error(
        'Privacy Consent Violation: Cannot upload skinPatchesBase64 without userConsentGranted=true'
      );
    }

    const res = await this.fetchImpl(`${this.baseUrl}/v1/analyze-skin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });

    if (!res.ok) {
      throw new Error(`RemoteApiAnalyzer HTTP ${res.status}`);
    }
    return (await res.json()) as AnalysisOutput;
  }
}

export class RemoteCatalogMatcher implements ProductMatcher {
  readonly id = 'remote-catalog-v1';
  private baseUrl: string;
  private fetchImpl: typeof fetch;

  constructor(baseUrl: string, fetchImpl: typeof fetch = fetch) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.fetchImpl = fetchImpl;
  }

  async matchFoundations(
    skinLab: Lab,
    undertone: Undertone,
    options?: { thOnly?: boolean; limit?: number }
  ): Promise<FoundationMatch[]> {
    const res = await this.fetchImpl(`${this.baseUrl}/v1/match-products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        skinLab,
        undertone,
        thOnly: options?.thOnly ?? false,
        limit: options?.limit ?? 5,
      }),
    });

    if (!res.ok) {
      throw new Error(`RemoteCatalogMatcher HTTP ${res.status}`);
    }
    const data = (await res.json()) as { foundations: FoundationMatch[] };
    return data.foundations;
  }
}

export function createSkinAnalyzer(mode?: string, apiBaseUrl?: string): SkinAnalyzer {
  const resolvedMode =
    mode ??
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ANALYZER_MODE) ??
    'local-hybrid';
  const resolvedUrl =
    apiBaseUrl ??
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ??
    'http://localhost:8000';

  if (resolvedMode === 'remote-api') {
    return new RemoteApiAnalyzer(resolvedUrl);
  }
  if (resolvedMode === 'local-color-only') {
    return new ColorScienceOnlyAnalyzer();
  }
  return new HybridZeroTrainingAnalyzer();
}

export function createProductMatcher(mode?: string, apiBaseUrl?: string): ProductMatcher {
  const resolvedMode =
    mode ??
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_MATCHER_MODE) ??
    'local-json';
  const resolvedUrl =
    apiBaseUrl ??
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ??
    'http://localhost:8000';

  if (resolvedMode === 'remote-api') {
    return new RemoteCatalogMatcher(resolvedUrl);
  }
  return new StaticJsonMatcher();
}
