import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { AmbientGlow } from './AmbientGlow';

describe('AmbientGlow Component', () => {
  it('renders children with ambient glow container', () => {
    const html = renderToString(
      createElement(
        AmbientGlow,
        { className: 'glow-panel', color: 'rgba(212, 122, 114, 0.15)' },
        createElement('p', null, 'Luminous Content')
      )
    );
    expect(html).toContain('Luminous Content');
    expect(html).toContain('glow-panel');
  });
});
