import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { LiquidEther } from './LiquidEther';

describe('LiquidEther React Component', () => {
  it('renders a canvas element with provided class name and styles', () => {
    const html = renderToString(
      createElement(LiquidEther, {
        className: 'test-fluid-class',
        style: { position: 'absolute' },
        colors: ['#000000', '#ffffff'],
        mouseForce: 30,
        autoDemo: false,
      })
    );
    expect(html).toContain('canvas');
    expect(html).toContain('test-fluid-class');
  });

  it('renders correctly with default props', () => {
    const html = renderToString(createElement(LiquidEther));
    expect(html).toContain('canvas');
  });

  it('contains fallback CSS mesh gradient layer', () => {
    const html = renderToString(
      createElement(LiquidEther, {
        colors: ['#eadaba', '#d47a72', '#faf9f6'],
      })
    );
    expect(html).toContain('liquid-ether-container');
    expect(html).toContain('css-mesh-fallback');
  });
});
