import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from '../lib/i18n';
import { Home } from './Home';

describe('Home Page', () => {
  it('renders illuminated primary analysis CTA, corner fluid toggle, and optical motion classes', () => {
    const html = renderToString(
      createElement(I18nProvider, null, createElement(MemoryRouter, null, createElement(Home)))
    );
    expect(html).toContain('glass-card');
    expect(html).toContain('btn-atelier-primary');
    expect(html).toContain('btn-atelier-ready-pulse');
    expect(html).toContain('animate-orbital-drift');
    expect(html).toContain('Monk Skin Tone Scale');
    expect(html).toContain('6,779');
    expect(html).toContain('/analyze');
  });
});
