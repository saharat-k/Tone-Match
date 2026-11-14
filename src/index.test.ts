import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Atelier Design Tokens & Motion Stylesheet', () => {
  const css = readFileSync(resolve(__dirname, 'index.css'), 'utf-8');

  it('defines complete obsidian color scale including 950, 850, 600, 300, and 50', () => {
    expect(css).toContain('--color-obsidian-950:');
    expect(css).toContain('--color-obsidian-850:');
    expect(css).toContain('--color-obsidian-600:');
    expect(css).toContain('--color-obsidian-300:');
    expect(css).toContain('--color-obsidian-50:');
  });

  it('defines explicit solid background and white ink on .btn-atelier-primary plus optical animations', () => {
    expect(css).toContain('.btn-atelier-primary');
    expect(css).toContain('background-color: #18181b');
    expect(css).toContain('color: #ffffff');
    expect(css).toContain('@keyframes atelier-shimmer');
    expect(css).toContain('@keyframes spectral-sweep');
    expect(css).toContain('@keyframes reticle-breathe');
    expect(css).toContain('@keyframes atelier-step-enter');
  });
});
