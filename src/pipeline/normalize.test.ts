import { describe, it, expect } from 'vitest';
import { normalizeKey, normalizeValue, isNonEmpty, toDisplayString } from './normalize';

describe('normalizeKey', () => {
  it('returns empty string for null', () => {
    expect(normalizeKey(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(normalizeKey(undefined as any)).toBe('');
  });

  it('trims whitespace', () => {
    expect(normalizeKey('  hello  ')).toBe('hello');
  });

  it('collapses internal whitespace', () => {
    expect(normalizeKey('hello   world')).toBe('hello world');
  });

  it('case-folds to lowercase', () => {
    expect(normalizeKey('HELLO World')).toBe('hello world');
  });

  it('preserves leading zeros in numbers', () => {
    expect(normalizeKey(7)).toBe('7');
    expect(normalizeKey('007')).toBe('007');
  });

  it('converts boolean to lowercase string', () => {
    expect(normalizeKey(true)).toBe('true');
    expect(normalizeKey(false)).toBe('false');
  });

  it('handles whitespace-only strings', () => {
    expect(normalizeKey('   ')).toBe('');
  });

  it('handles Date objects', () => {
    const date = new Date('2024-01-15T12:00:00.000Z');
    expect(normalizeKey(date)).toBe('2024-01-15t12:00:00.000z');
  });
});

describe('normalizeValue', () => {
  it('behaves the same as normalizeKey', () => {
    expect(normalizeValue('TEST')).toBe('test');
    expect(normalizeValue(null)).toBe('');
  });
});

describe('isNonEmpty', () => {
  it('returns false for null', () => {
    expect(isNonEmpty(null)).toBe(false);
  });

  it('returns false for undefined', () => {
    expect(isNonEmpty(undefined as any)).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(isNonEmpty('')).toBe(false);
  });

  it('returns false for whitespace-only string', () => {
    expect(isNonEmpty('   ')).toBe(false);
  });

  it('returns true for non-empty string', () => {
    expect(isNonEmpty('hello')).toBe(true);
  });

  it('returns true for number', () => {
    expect(isNonEmpty(0)).toBe(true);
    expect(isNonEmpty(42)).toBe(true);
  });

  it('returns true for boolean', () => {
    expect(isNonEmpty(true)).toBe(true);
    expect(isNonEmpty(false)).toBe(true);
  });

  it('returns true for Date', () => {
    expect(isNonEmpty(new Date())).toBe(true);
  });
});

describe('toDisplayString', () => {
  it('returns empty string for null', () => {
    expect(toDisplayString(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(toDisplayString(undefined as any)).toBe('');
  });

  it('converts number to string', () => {
    expect(toDisplayString(42)).toBe('42');
  });

  it('converts boolean to string', () => {
    expect(toDisplayString(true)).toBe('true');
    expect(toDisplayString(false)).toBe('false');
  });

  it('returns string as-is', () => {
    expect(toDisplayString('hello')).toBe('hello');
  });

  it('converts Date to ISO string', () => {
    const date = new Date('2024-01-15T12:00:00.000Z');
    expect(toDisplayString(date)).toBe('2024-01-15T12:00:00.000Z');
  });
});
