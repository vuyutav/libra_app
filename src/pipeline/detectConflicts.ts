// pipeline/detectConflicts.ts - C4: Detect conflicts from matches

import type { RowMatch, ConflictRow } from './types';

/**
 * Extract conflicts from RowMatch[]
 * C4: Filter matches with conflicts; default choice: 'keep'
 */
export function detectConflicts(matches: RowMatch[]): ConflictRow[] {
  const conflicts: ConflictRow[] = [];
  
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    if (!match) continue;
    
    if (match.hasConflict) {
      conflicts.push({
        matchIndex: i,
        keyRaw: match.keyRaw,
        existingValue: match.targetOriginal,
        incomingValue: match.sourceValue,
        choice: 'keep' // Default choice
      });
    }
  }
  
  return conflicts;
}
