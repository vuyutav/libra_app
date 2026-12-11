// pipeline/sortRows.ts - C6: Sort final rows by various modes

import type { FinalRow, SortMode } from './types';
import { normalizeKey } from './normalize';

/**
 * Sort final rows by the specified mode
 * C6: 
 * - 'original' → stable sort by targetRowIndex
 * - 'key_asc' → localeCompare on normalized key; ties broken by targetRowIndex; blank keys sort last
 */
export function sortRows(rows: FinalRow[], mode: SortMode): FinalRow[] {
  // Create a copy to avoid mutating the input
  const sorted = [...rows];
  
  switch (mode) {
    case 'original':
      // Stable sort by targetRowIndex (already in order, but let's be explicit)
      sorted.sort((a, b) => a.targetRowIndex - b.targetRowIndex);
      break;
    
    case 'key_asc':
      sorted.sort((a, b) => {
        const keyA = normalizeKey(a.keyRaw);
        const keyB = normalizeKey(b.keyRaw);
        
        // Blank keys sort last
        if (keyA === '' && keyB === '') {
          // Both blank - maintain original order
          return a.targetRowIndex - b.targetRowIndex;
        }
        if (keyA === '') return 1;
        if (keyB === '') return -1;
        
        // localeCompare for alphabetical sorting
        const cmp = keyA.localeCompare(keyB, undefined, { 
          numeric: true,
          sensitivity: 'base'
        });
        
        // Ties broken by targetRowIndex
        if (cmp === 0) {
          return a.targetRowIndex - b.targetRowIndex;
        }
        
        return cmp;
      });
      break;
  }
  
  return sorted;
}
