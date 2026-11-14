import { describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { I18nProvider } from '../lib/i18n';
import { CameraCapture } from './CameraCapture';

describe('CameraCapture component', () => {
  it('renders always-visible btn-atelier-primary camera trigger and highlights actions when idle', () => {
    const html = renderToString(
      <I18nProvider>
        <CameraCapture
          cameraActive={false}
          videoRef={createRef()}
          onStartCamera={vi.fn()}
          onStopCamera={vi.fn()}
          onCapture={vi.fn()}
          onFileUpload={vi.fn()}
          highlightCaptureGuide={true}
        />
      </I18nProvider>
    );
    expect(html).toContain('btn-atelier-primary');
    expect(html).toContain('ring-atelier-gold');
    expect(html).not.toContain('bg-obsidian-950');
  });

  it('renders capture button and breathing reticle when camera is active', () => {
    const html = renderToString(
      <I18nProvider>
        <CameraCapture
          cameraActive={true}
          videoRef={createRef()}
          onStartCamera={vi.fn()}
          onStopCamera={vi.fn()}
          onCapture={vi.fn()}
          onFileUpload={vi.fn()}
        />
      </I18nProvider>
    );
    expect(html).toContain('btn-atelier-primary');
    expect(html).toContain('animate-reticle-breathe');
  });
});
