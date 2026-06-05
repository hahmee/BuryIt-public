import { describe, it, expect } from 'vitest';
import { formatTitle, formatBytes, cn } from './utils';

describe('formatTitle', () => {
  it('adds R.I.P. suffix to title', () => {
    expect(formatTitle('My Diet')).toBe('My Diet, R.I.P.');
  });

  it('does not duplicate R.I.P. if already present', () => {
    expect(formatTitle('My Diet, R.I.P.')).toBe('My Diet, R.I.P.');
  });

  it('handles case-insensitive R.I.P. detection', () => {
    expect(formatTitle('My Diet r.i.p.')).toBe('My Diet r.i.p.');
    expect(formatTitle('R.I.P. My Diet')).toBe('R.I.P. My Diet');
  });

  it('handles empty string', () => {
    expect(formatTitle('')).toBe(', R.I.P.');
  });
});

describe('formatBytes', () => {
  it('formats 0 bytes', () => {
    expect(formatBytes(0)).toBe('0 Byte');
  });

  it('formats bytes correctly', () => {
    expect(formatBytes(500)).toBe('500 Bytes');
  });

  it('formats kilobytes correctly', () => {
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1536)).toBe('2 KB'); // rounds to nearest
  });

  it('formats megabytes correctly', () => {
    expect(formatBytes(1048576)).toBe('1 MB');
  });

  it('respects decimals option', () => {
    expect(formatBytes(1536, { decimals: 2 })).toBe('1.50 KB');
  });

  it('uses accurate size notation when specified', () => {
    expect(formatBytes(1024, { sizeType: 'accurate' })).toBe('1 KiB');
    expect(formatBytes(1048576, { sizeType: 'accurate' })).toBe('1 MiB');
  });
});

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('px-2', 'py-1')).toBe('px-2 py-1');
  });

  it('resolves tailwind conflicts (later wins)', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('handles conditional classes', () => {
    const isActive = true;
    const isInactive = false;
    expect(cn('base', isActive && 'active')).toBe('base active');
    expect(cn('base', isInactive && 'active')).toBe('base');
  });

  it('handles object syntax', () => {
    expect(cn({ 'bg-blue-500': true, 'bg-gray-500': false })).toBe(
      'bg-blue-500'
    );
  });
});
