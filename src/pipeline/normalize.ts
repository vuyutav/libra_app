// pipeline/normalize.ts - Key and value normalization functions

import type { CellValue } from './types';

/**
 * Normalize a cell value for use as a matching key.
 * - null/undefined/whitespace-only → ""
 * - Convert to string; trim(); collapse internal runs of whitespace to single space
 * - Case-fold with toLowerCase()
 * - Numbers stay strings: 7 → "7", "007" → "007" (leading zeros preserved)
 * - Dates: convert via toISOString() for comparison only
 * - Booleans: "true" / "false" lowercase
 */
export function normalizeKey(raw: CellValue): string {
  if (raw === null || raw === undefined) {
    return '';
  }
  
  // Handle Date objects (SheetJS may return these)
  if (raw instanceof Date) {
    return raw.toISOString().toLowerCase();
  }
  
  // Handle booleans
  if (typeof raw === 'boolean') {
    return raw.toString().toLowerCase();
  }
  
  // Handle numbers - preserve leading zeros by converting to string directly
  if (typeof raw === 'number') {
    return raw.toString();
  }
  
  // Handle strings
  if (typeof raw === 'string') {
    // Trim and check for whitespace-only
    const trimmed = raw.trim();
    if (trimmed === '') {
      return '';
    }
    
    // Collapse internal runs of whitespace to single space
    const collapsed = trimmed.replace(/\s+/g, ' ');
    
    // Case-fold
    return collapsed.toLowerCase();
  }
  
  // Fallback for any other types
  return String(raw).trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Normalize a cell value for comparison (determining conflicts).
 * Similar to normalizeKey but used for value comparison.
 */
export function normalizeValue(raw: CellValue): string {
  return normalizeKey(raw);
}

/**
 * Check if a cell value is non-empty (not null, undefined, or whitespace-only string)
 */
export function isNonEmpty(value: CellValue): boolean {
  if (value === null || value === undefined) {
    return false;
  }
  
  if (value instanceof Date) {
    return true;
  }
  
  if (typeof value === 'string') {
    return value.trim() !== '';
  }
  
  return true;
}

/**
 * Convert a cell value to a display string
 */
export function toDisplayString(value: CellValue): string {
  if (value === null || value === undefined) {
    return '';
  }
  
  if (value instanceof Date) {
    return value.toISOString();
  }
  
  if (typeof value === 'boolean') {
    return value.toString();
  }
  
  return String(value);
}
