import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from '../lib/i18n';
import { Analyze } from './Analyze';

describe('Analyze Continuous Atelier Workstation', () => {
  it('renders studio controls, continuous sections, live dossier, and bespoke icons', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(MemoryRouter, { initialEntries: ['/analyze'] }, createElement(Analyze))
      )
    );
    expect(html).toContain('chiseled-glass');
    expect(html).toContain('Monk');
    expect(html).toContain('Studio Controls');
    expect(html).toContain('Live Matches');
    expect(html).toContain('STANDBY');
    expect(html).toContain('font-serif');
  });
});
