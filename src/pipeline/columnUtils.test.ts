import { describe, it, expect } from 'vitest';
import { getColumnLetter, getColumnSample } from './columnUtils';
import type { ParsedSheet } from './types';

describe('getColumnLetter', () => {
  it('returns A for index 0', () => {
    expect(getColumnLetter(0)).toBe('A');
  });

  it('returns B for index 1', () => {
    expect(getColumnLetter(1)).toBe('B');
  });

  it('returns Z for index 25', () => {
    expect(getColumnLetter(25)).toBe('Z');
  });

  it('returns AA for index 26', () => {
    expect(getColumnLetter(26)).toBe('AA');
  });

  it('returns AB for index 27', () => {
    expect(getColumnLetter(27)).toBe('AB');
  });

  it('returns AZ for index 51', () => {
    expect(getColumnLetter(51)).toBe('AZ');
  });

  it('returns BA for index 52', () => {
    expect(getColumnLetter(52)).toBe('BA');
  });

  it('returns ZZ for index 701', () => {
    expect(getColumnLetter(701)).toBe('ZZ');
  });

  it('returns AAA for index 702', () => {
    expect(getColumnLetter(702)).toBe('AAA');
  });
});

describe('getColumnSample', () => {
  const createSheet = (headers: string[], rows: (string | number | null)[][]): ParsedSheet => ({
    name: 'Test',
    headers,
    rows: rows.map(r => r.map(c => c ?? null)),
    rowCount: rows.length
  });

  it('returns empty string for empty sheet', () => {
    const sheet = createSheet(['Col1'], []);
    expect(getColumnSample(sheet, 0)).toBe('');
  });

  it('returns first non-empty cell', () => {
    const sheet = createSheet(['Col1'], [[null], ['value1'], ['value2']]);
    expect(getColumnSample(sheet, 0)).toBe('value1');
  });

  it('truncates long values to 24 chars', () => {
    const longValue = 'This is a very long value that should be truncated';
    const sheet = createSheet(['Col1'], [[longValue]]);
    // 21 chars + "..." = 24 chars total
    expect(getColumnSample(sheet, 0)).toBe('This is a very long v...');
  });

  it('skips null and empty cells', () => {
    const sheet = createSheet(['Col1'], [[null], ['', ''], ['found']]);
    expect(getColumnSample(sheet, 0)).toBe('found');
  });

  it('returns empty string for invalid column index', () => {
    const sheet = createSheet(['Col1'], [['value']]);
    expect(getColumnSample(sheet, -1)).toBe('');
    expect(getColumnSample(sheet, 5)).toBe('');
  });
});
