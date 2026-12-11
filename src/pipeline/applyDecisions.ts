// pipeline/applyDecisions.ts - C5: Apply conflict decisions to produce final rows

import type { RowMatch, ConflictRow, FinalRow, CellValue, ConflictChoice } from './types';

/**
 * Apply conflict decisions to matches and produce final rows
 * C5: Resolves final values based on conflict decisions
 */
export function applyDecisions(
  matches: RowMatch[],
  conflicts: ConflictRow[]
): FinalRow[] {
  // Build a map of matchIndex -> choice for quick lookup
  const decisionMap = new Map<number, ConflictChoice>();
  for (const conflict of conflicts) {
    decisionMap.set(conflict.matchIndex, conflict.choice);
  }
  
  const finalRows: FinalRow[] = [];
  
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    if (!match) continue;
    
    let finalValue: CellValue;
    
    switch (match.status) {
      case 'matched':
        if (match.hasConflict) {
          // Check the decision
          const choice = decisionMap.get(i) ?? 'keep';
          finalValue = choice === 'overwrite' ? match.sourceValue : match.targetOriginal;
        } else {
          // No conflict - use source value
          finalValue = match.sourceValue;
        }
        break;
      
      case 'source_blank':
        // Source value is blank - keep target original
        finalValue = match.targetOriginal;
        break;
      
      case 'unmatched':
        // No match found - keep target original
        finalValue = match.targetOriginal;
        break;
      
      default:
        finalValue = match.targetOriginal;
    }
    
    finalRows.push({
      targetRowIndex: match.targetRowIndex,
      keyRaw: match.keyRaw,
      targetOriginal: match.targetOriginal,
      sourceValue: match.sourceValue,
      finalValue,
      status: match.status
    });
  }
  
  return finalRows;
}
