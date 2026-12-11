// pipeline/matchRows.ts - C3: Match target rows against source index

import type { ParsedSheet, ColumnMapping, RowMatch, CellValue } from './types';
import { normalizeKey, normalizeValue, isNonEmpty } from './normalize';
import { buildValueIndex } from './buildMatchIndex';

/**
 * Match target rows against source index
 * C3: Returns RowMatch[] with status and conflict flags
 * 
 * Status logic:
 * - 'matched': key found & source value non-empty
 * - 'source_blank': key found but value blank
 * - 'unmatched': key not found or target key blank
 */
export function matchRows(
  target: ParsedSheet,
  source: ParsedSheet,
  mapping: ColumnMapping
): RowMatch[] {
  const matches: RowMatch[] = [];
  
  const targetKeyColIndex = target.headers.indexOf(mapping.targetKeyCol);
  const targetFillColIndex = target.headers.indexOf(mapping.targetFillCol);
  
  if (targetKeyColIndex === -1 || targetFillColIndex === -1) {
    return matches;
  }
  
  // Build source value index
  const { index: sourceIndex } = buildValueIndex(
    source, 
    mapping.sourceKeyCol, 
    mapping.sourceValueCol
  );
  
  for (let i = 0; i < target.rows.length; i++) {
    const row = target.rows[i];
    if (!row) continue;
    
    const keyRaw = row[targetKeyColIndex] ?? null;
    const keyNormalized = normalizeKey(keyRaw);
    const targetOriginal = row[targetFillColIndex] ?? null;
    
    // If target key is blank, it's unmatched
    if (keyNormalized === '') {
      matches.push({
        targetRowIndex: i,
        keyRaw,
        keyNormalized,
        targetOriginal,
        sourceValue: null,
        status: 'unmatched',
        hasConflict: false
      });
      continue;
    }
    
    // Look up source value
    const sourceEntry = sourceIndex.get(keyNormalized);
    
    let status: RowMatch['status'];
    let hasConflict = false;
    let sourceValue: CellValue;
    
    if (!sourceEntry) {
      // Key not found in source
      status = 'unmatched';
      sourceValue = null;
    } else {
      sourceValue = sourceEntry.value;
      
      if (!isNonEmpty(sourceValue)) {
        // Key found but source value is blank
        status = 'source_blank';
      } else {
        // Key found with non-empty source value
        status = 'matched';
        
        // Check for conflict: target non-empty AND differs from source
        if (isNonEmpty(targetOriginal)) {
          const normalizedTarget = normalizeValue(targetOriginal);
          const normalizedSource = normalizeValue(sourceValue);
          
          if (normalizedTarget !== normalizedSource) {
            hasConflict = true;
          }
        }
      }
    }
    
    matches.push({
      targetRowIndex: i,
      keyRaw,
      keyNormalized,
      targetOriginal,
      sourceValue,
      status,
      hasConflict
    });
  }
  
  return matches;
}
