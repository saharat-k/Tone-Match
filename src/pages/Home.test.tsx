import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from '../lib/i18n';
import { Home } from './Home';

describe('Home Page', () => {
  it('renders floating glass hero card with primary analysis CTA and fluid toggle', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(MemoryRouter, null, createElement(Home))
      )
    );
    expect(html).toContain('glass-card');
    expect(html).toContain('Monk Skin Tone Scale');
    expect(html).toContain('6,779');
    expect(html).toContain('/analyze');
  });
});
