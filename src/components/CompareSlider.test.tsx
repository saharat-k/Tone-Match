import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { CompareSlider } from './CompareSlider';

describe('CompareSlider', () => {
  it('renders left and right color swatches and labels', () => {
    const html = renderToString(
      createElement(CompareSlider, {
        leftColor: '#F7EBE1',
        rightColor: '#D47A72',
        leftLabel: 'Your Skin',
        rightLabel: 'Selected Shade',
      })
    );
    expect(html).toContain('Your Skin');
    expect(html).toContain('Selected Shade');
    expect(html).toContain('#F7EBE1');
    expect(html).toContain('#D47A72');
  });

  it('renders a slider divider handle with role or aria attributes', () => {
    const html = renderToString(
      createElement(CompareSlider, {
        leftColor: '#EADABA',
        rightColor: '#4A7259',
      })
    );
    expect(html).toContain('slider');
  });
});
