import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from './lib/i18n';
import { Layout } from './App';

describe('App Global Layout Shell', () => {
  it('renders brand mark, floating glass navigation header, and luxury footer', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(
          MemoryRouter,
          { initialEntries: ['/'] },
          createElement(Layout)
        )
      )
    );
    expect(html).toContain('Tone');
    expect(html).toContain('Match');
    expect(html).toContain('Personal Color &amp; Shade Studio');
    expect(html).toContain('glass-surface');
    expect(html).toContain('Monk Skin Tone Scale');
  });
});
