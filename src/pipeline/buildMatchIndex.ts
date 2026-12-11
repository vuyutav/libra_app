// pipeline/buildMatchIndex.ts - C2: Build lookup index from source sheet

import type { ParsedSheet, CellValue } from './types';
import { normalizeKey } from './normalize';

/**
 * Build a map from normalized key to array of values (last-wins policy)
 * C2: Output: map normalizeKey(cell) → [values...] preserving source row order
 * Duplicate-key policy: last-wins with warning
 */
export function buildMatchIndex(
  sheet: ParsedSheet, 
  keyCol: string
): { index: Map<string, CellValue[]>; duplicateKeyCount: number } {
  const index = new Map<string, CellValue[]>();
  const keyColIndex = sheet.headers.indexOf(keyCol);
  
  if (keyColIndex === -1) {
    return { index, duplicateKeyCount: 0 };
  }
  
  // Track which keys we've seen (for duplicate detection)
  const seenKeys = new Map<string, number>();
  let duplicateKeyCount = 0;
  
  for (let i = 0; i < sheet.rows.length; i++) {
    const row = sheet.rows[i];
    if (!row) continue;
    
    const rawKey = row[keyColIndex] ?? null;
    const normalizedKey = normalizeKey(rawKey);
    
    // Skip blank keys
    if (normalizedKey === '') continue;
    
    // Get the value column (for now, we'll store all values and let matchRows pick)
    // Actually, we need to store the whole row index so we can look up any column later
    // Let's store the row index instead
    const existing = index.get(normalizedKey);
    if (existing) {
      // Last-wins: replace with new row index
      existing[0] = i; // Store row index
      duplicateKeyCount++;
    } else {
      index.set(normalizedKey, [i]); // Store row index
    }
    
    // Track for counting
    seenKeys.set(normalizedKey, (seenKeys.get(normalizedKey) ?? 0) + 1);
  }
  
  // Count actual duplicates (keys that appeared more than once)
  duplicateKeyCount = 0;
  for (const count of seenKeys.values()) {
    if (count > 1) duplicateKeyCount += count - 1;
  }
  
  return { index, duplicateKeyCount };
}

/**
 * Internal result type for value index that can distinguish "not found" from "found with null"
 */
export interface ValueIndexResult {
  index: Map<string, { found: true; value: CellValue }>;
  duplicateKeyCount: number;
}

/**
 * Build a map from normalized key to source value from a specific column
 * This is the actual lookup needed for matching.
 * Uses a wrapper object to distinguish "key exists with null value" from "key not found".
 */
export function buildValueIndex(
  sheet: ParsedSheet,
  keyCol: string,
  valueCol: string
): ValueIndexResult {
  const index = new Map<string, { found: true; value: CellValue }>();
  const keyColIndex = sheet.headers.indexOf(keyCol);
  const valueColIndex = sheet.headers.indexOf(valueCol);
  
  if (keyColIndex === -1 || valueColIndex === -1) {
    return { index, duplicateKeyCount: 0 };
  }
  
  const seenKeys = new Map<string, number>();
  
  for (const row of sheet.rows) {
    if (!row) continue;
    
    const rawKey = row[keyColIndex] ?? null;
    const normalizedKey = normalizeKey(rawKey);
    
    // Skip blank keys
    if (normalizedKey === '') continue;
    
    const value = row[valueColIndex] ?? null;
    
    // Last-wins policy - store with wrapper to distinguish from "not found"
    index.set(normalizedKey, { found: true, value });
    seenKeys.set(normalizedKey, (seenKeys.get(normalizedKey) ?? 0) + 1);
  }
  
  // Count duplicates
  let duplicateKeyCount = 0;
  for (const count of seenKeys.values()) {
    if (count > 1) duplicateKeyCount += count - 1;
  }
  
  return { index, duplicateKeyCount };
}
