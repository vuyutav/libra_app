import { describe, it, expect } from 'vitest';
import { matchRows } from './matchRows';
import { detectConflicts } from './detectConflicts';
import { applyDecisions } from './applyDecisions';
import { sortRows } from './sortRows';
import type { ParsedSheet, ColumnMapping, FinalRow } from './types';

describe('matchRows', () => {
  const createSourceSheet = (rows: (string | number | null)[][]): ParsedSheet => ({
    name: 'Source',
    headers: ['ID', 'Value'],
    rows: rows.map(r => r.map(c => c ?? null)),
    rowCount: rows.length
  });

  const createTargetSheet = (rows: (string | number | null)[][]): ParsedSheet => ({
    name: 'Target',
    headers: ['ID', 'Existing'],
    rows: rows.map(r => r.map(c => c ?? null)),
    rowCount: rows.length
  });

  const defaultMapping: ColumnMapping = {
    sourceKeyCol: 'ID',
    targetKeyCol: 'ID',
    sourceValueCol: 'Value',
    targetFillCol: 'Existing'
  };

  it('matches rows by normalized key', () => {
    const source = createSourceSheet([['A1', 'Source1'], ['A2', 'Source2']]);
    const target = createTargetSheet([['A1', null], ['A2', null]]);

    const matches = matchRows(target, source, defaultMapping);

    expect(matches).toHaveLength(2);
    expect(matches[0]?.status).toBe('matched');
    expect(matches[0]?.sourceValue).toBe('Source1');
    expect(matches[1]?.status).toBe('matched');
    expect(matches[1]?.sourceValue).toBe('Source2');
  });

  it('marks unmatched rows correctly', () => {
    const source = createSourceSheet([['A1', 'Source1']]);
    const target = createTargetSheet([['A1', null], ['A2', null]]);

    const matches = matchRows(target, source, defaultMapping);

    expect(matches).toHaveLength(2);
    expect(matches[0]?.status).toBe('matched');
    expect(matches[1]?.status).toBe('unmatched');
  });

  it('marks source_blank correctly', () => {
    const source = createSourceSheet([['A1', null]]);
    const target = createTargetSheet([['A1', null]]);

    const matches = matchRows(target, source, defaultMapping);

    expect(matches).toHaveLength(1);
    expect(matches[0]?.status).toBe('source_blank');
  });

  it('detects conflicts when target has different value', () => {
    const source = createSourceSheet([['A1', 'NewValue']]);
    const target = createTargetSheet([['A1', 'OldValue']]);

    const matches = matchRows(target, source, defaultMapping);

    expect(matches).toHaveLength(1);
    expect(matches[0]?.hasConflict).toBe(true);
  });

  it('case-insensitive comparison does not trigger conflict', () => {
    const source = createSourceSheet([['A1', 'VALUE']]);
    const target = createTargetSheet([['A1', 'value']]);

    const matches = matchRows(target, source, defaultMapping);

    expect(matches).toHaveLength(1);
    expect(matches[0]?.hasConflict).toBe(false);
  });

  it('preserves leading zeros in keys', () => {
    const source = createSourceSheet([['007', 'Bond'], ['7', 'Other']]);
    const target = createTargetSheet([['007', null], ['7', null]]);

    const matches = matchRows(target, source, defaultMapping);

    expect(matches).toHaveLength(2);
    // Both should be matched separately
    expect(matches[0]?.sourceValue).toBe('Bond');
    expect(matches[1]?.sourceValue).toBe('Other');
  });
});

describe('detectConflicts', () => {
  it('returns empty array when no conflicts', () => {
    const matches = matchRows(
      { name: 'T', headers: ['ID', 'Val'], rows: [[null, null]], rowCount: 1 },
      { name: 'S', headers: ['ID', 'Val'], rows: [[null, 'v']], rowCount: 1 },
      { sourceKeyCol: 'ID', targetKeyCol: 'ID', sourceValueCol: 'Val', targetFillCol: 'Val' }
    );

    const conflicts = detectConflicts(matches);
    expect(conflicts).toHaveLength(0);
  });

  it('extracts conflicts with default keep choice', () => {
    // Create a simple conflict scenario
    const source: ParsedSheet = {
      name: 'S',
      headers: ['ID', 'Value'],
      rows: [['A1', 'New']],
      rowCount: 1
    };
    const target: ParsedSheet = {
      name: 'T',
      headers: ['ID', 'Existing'],
      rows: [['A1', 'Old']],
      rowCount: 1
    };

    const matches = matchRows(target, source, {
      sourceKeyCol: 'ID',
      targetKeyCol: 'ID',
      sourceValueCol: 'Value',
      targetFillCol: 'Existing'
    });
    const conflicts = detectConflicts(matches);

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]?.choice).toBe('keep');
  });
});

describe('applyDecisions', () => {
  it('uses source value when no conflict', () => {
    const matches = [
      {
        targetRowIndex: 0,
        keyRaw: 'A1',
        keyNormalized: 'a1',
        targetOriginal: null,
        sourceValue: 'NewValue',
        status: 'matched' as const,
        hasConflict: false
      }
    ];
    const conflicts: never[] = [];

    const result = applyDecisions(matches, conflicts);

    expect(result).toHaveLength(1);
    expect(result[0]?.finalValue).toBe('NewValue');
  });

  it('keeps existing value when choice is keep', () => {
    const matches = [
      {
        targetRowIndex: 0,
        keyRaw: 'A1',
        keyNormalized: 'a1',
        targetOriginal: 'OldValue',
        sourceValue: 'NewValue',
        status: 'matched' as const,
        hasConflict: true
      }
    ];
    const conflicts = [
      {
        matchIndex: 0,
        keyRaw: 'A1',
        existingValue: 'OldValue',
        incomingValue: 'NewValue',
        choice: 'keep' as const
      }
    ];

    const result = applyDecisions(matches, conflicts);

    expect(result[0]?.finalValue).toBe('OldValue');
  });

  it('overwrites when choice is overwrite', () => {
    const matches = [
      {
        targetRowIndex: 0,
        keyRaw: 'A1',
        keyNormalized: 'a1',
        targetOriginal: 'OldValue',
        sourceValue: 'NewValue',
        status: 'matched' as const,
        hasConflict: true
      }
    ];
    const conflicts = [
      {
        matchIndex: 0,
        keyRaw: 'A1',
        existingValue: 'OldValue',
        incomingValue: 'NewValue',
        choice: 'overwrite' as const
      }
    ];

    const result = applyDecisions(matches, conflicts);

    expect(result[0]?.finalValue).toBe('NewValue');
  });
});

describe('sortRows', () => {
  const createRow = (idx: number, key: string, finalValue: string): FinalRow => ({
    targetRowIndex: idx,
    keyRaw: key,
    targetOriginal: null,
    sourceValue: finalValue,
    finalValue,
    status: 'matched'
  });

  it('sorts by original order', () => {
    const rows = [
      createRow(2, 'C', 'c'),
      createRow(0, 'A', 'a'),
      createRow(1, 'B', 'b')
    ];

    const sorted = sortRows(rows, 'original');

    expect(sorted[0]?.keyRaw).toBe('A');
    expect(sorted[1]?.keyRaw).toBe('B');
    expect(sorted[2]?.keyRaw).toBe('C');
  });

  it('sorts by key ascending', () => {
    const rows = [
      createRow(0, 'C', 'c'),
      createRow(1, 'A', 'a'),
      createRow(2, 'B', 'b')
    ];

    const sorted = sortRows(rows, 'key_asc');

    expect(sorted[0]?.keyRaw).toBe('A');
    expect(sorted[1]?.keyRaw).toBe('B');
    expect(sorted[2]?.keyRaw).toBe('C');
  });

  it('places blank keys at end when sorting by key', () => {
    const rows = [
      createRow(0, 'B', 'b'),
      createRow(1, '', ''),
      createRow(2, 'A', 'a')
    ];

    const sorted = sortRows(rows, 'key_asc');

    expect(sorted[0]?.keyRaw).toBe('A');
    expect(sorted[1]?.keyRaw).toBe('B');
    expect(sorted[2]?.keyRaw).toBe('');
  });

  it('breaks ties by original index', () => {
    const rows = [
      createRow(2, 'A', 'a2'),
      createRow(0, 'A', 'a0'),
      createRow(1, 'A', 'a1')
    ];

    const sorted = sortRows(rows, 'key_asc');

    expect(sorted[0]?.finalValue).toBe('a0');
    expect(sorted[1]?.finalValue).toBe('a1');
    expect(sorted[2]?.finalValue).toBe('a2');
  });
});
