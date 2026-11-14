import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from '../lib/i18n';
import { Result } from './Result';

describe('Result Page', () => {
  it('renders illuminated btn-atelier-primary CTA in empty session view', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(MemoryRouter, { initialEntries: ['/result'] }, createElement(Result))
      )
    );
    expect(html).toContain('btn-atelier-primary');
    expect(html).not.toContain('bg-obsidian-950');
    expect(html).toContain('/analyze');
  });
});
