import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { TiltCard } from './TiltCard';

describe('TiltCard Component', () => {
  it('renders children inside perspective container', () => {
    const html = renderToString(
      createElement(
        TiltCard,
        { className: 'custom-card', maxTilt: 10, glare: true },
        createElement('span', null, 'Card Content')
      )
    );
    expect(html).toContain('Card Content');
    expect(html).toContain('custom-card');
  });
});
