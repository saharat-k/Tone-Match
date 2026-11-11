import type { AnalyzeSkinRequest } from './contracts';

const SESSION_KEY = 'tonematch_session_v1';

export function saveSession(data: AnalyzeSkinRequest): void {
  try {
    // Privacy anti-goal enforcement: strip any image patches before persisting to sessionStorage
    const sanitized: AnalyzeSkinRequest = {
      features: data.features,
      quizAnswers: data.quizAnswers,
      manualMonkLevel: data.manualMonkLevel,
      overrideMode: data.overrideMode,
      hasQualityWarning: data.hasQualityWarning,
      userConsentGranted: false,
      skinPatchesBase64: undefined,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function loadSession(): AnalyzeSkinRequest | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.quizAnswers)) {
      return null;
    }
    return parsed as AnalyzeSkinRequest;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}
