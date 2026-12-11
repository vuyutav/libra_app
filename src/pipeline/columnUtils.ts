// pipeline/columnUtils.ts - Column letter and sample value utilities

import type { ParsedSheet } from './types';

/**
 * Convert 0-based column index to Excel-style column letter
 * 0 → A, 1 → B, ..., 25 → Z, 26 → AA, 27 → AB, ..., 51 → AZ, 52 → BA, ..., 701 → ZZ, 702 → AAA
 */
export function getColumnLetter(index: number): string {
  let letter = '';
  let n = index;
  while (n >= 0) {
    letter = String.fromCharCode(65 + (n % 26)) + letter;
    n = Math.floor(n / 26) - 1;
  }
  return letter;
}

/**
 * Get the first non-empty cell value from a column as a sample
 * Returns empty string if no non-empty cells found
 * Truncates to 24 characters with ellipsis if longer
 */
export function getColumnSample(sheet: ParsedSheet, colIndex: number): string {
  if (colIndex < 0 || colIndex >= sheet.headers.length) return '';
  
  for (const row of sheet.rows) {
    if (!row) continue;
    const cell = row[colIndex];
    if (cell !== null && cell !== undefined) {
      const str = String(cell).trim();
      if (str !== '') {
        return str.length > 24 ? str.slice(0, 21) + '...' : str;
      }
    }
  }
  return '';
}
