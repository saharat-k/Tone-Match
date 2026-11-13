import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from '../lib/i18n';
import { Analyze } from './Analyze';

describe('Analyze Side-by-Side Pro Lab', () => {
  it('renders studio controls, live dossier container, compact matches, and tabs', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(MemoryRouter, { initialEntries: ['/analyze'] }, createElement(Analyze))
      )
    );
    expect(html).toContain('glass-card');
    expect(html).toContain('Monk');
    expect(html).toContain('กล้อง / รูปถ่าย');
    expect(html).toContain('เลือก Monk เอง');
    expect(html).toContain('bg-obsidian-900');
    expect(html).not.toContain('lg:grid-cols-5');
  });
});
