import { describe, it, expect } from 'vitest';

import { hashStr, artFor } from './art';

describe('hashStr', () => {
  it('is deterministic for the same input', () => {
    expect(hashStr('abc')).toBe(hashStr('abc'));
  });

  it('always returns a non-negative number', () => {
    expect(hashStr('')).toBeGreaterThanOrEqual(0);
    expect(hashStr('some-song-id')).toBeGreaterThanOrEqual(0);
    expect(hashStr('!@#$%^&*()')).toBeGreaterThanOrEqual(0);
  });

  it('produces different hashes for different inputs', () => {
    expect(hashStr('song-1')).not.toBe(hashStr('song-2'));
  });
});

describe('artFor', () => {
  it('is deterministic for the same seed', () => {
    expect(artFor('track-42')).toBe(artFor('track-42'));
  });

  it('returns a CSS gradient string', () => {
    const css = artFor('track-42');
    expect(css).toContain('radial-gradient');
    expect(css).toContain('linear-gradient');
  });

  it('varies with the seed', () => {
    expect(artFor('a')).not.toBe(artFor('b'));
  });
});
