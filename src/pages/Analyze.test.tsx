import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { I18nProvider } from '../lib/i18n';
import { Analyze } from './Analyze';

describe('Analyze Guided Atelier Stepper', () => {
  it('renders 3-step stepper, compact status pill, centered stage with pb-28 clearance, and sticky bottom dock', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(MemoryRouter, { initialEntries: ['/analyze'] }, createElement(Analyze))
      )
    );
    expect(html).toContain('data-testid="atelier-stepper"');
    expect(html).toContain('data-testid="compact-status-pill"');
    expect(html).toContain('data-testid="sticky-action-dock"');
    expect(html).toContain('animate-atelier-step');
    expect(html).toContain('pb-28');
    expect(html).toContain('STANDBY');
    expect(html).toContain('aria-current="step"');
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html).not.toContain('bg-obsidian-950');
    expect(html).not.toContain('btn-atelier-ready-pulse');
  });

  it('activates illuminated ready Next CTA immediately when arriving via ?mode=manual&mst=5', () => {
    const html = renderToString(
      createElement(
        I18nProvider,
        null,
        createElement(
          MemoryRouter,
          { initialEntries: ['/analyze?mode=manual&mst=5'] },
          createElement(Analyze)
        )
      )
    );
    expect(html).toContain('MST 5');
    expect(html).toContain('btn-atelier-ready-pulse');
  });
});
