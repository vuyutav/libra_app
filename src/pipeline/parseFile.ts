// pipeline/parseFile.ts - C1: Parse Excel/CSV files in-browser

import * as XLSX from 'xlsx';
import type { ParsedSheet, ParsedWorkbook, CellValue } from './types';
import { EmptyFileError } from './types';

/**
 * Strip BOM from a string if present
 */
function stripBOM(str: string): string {
  if (str.charCodeAt(0) === 0xFEFF) {
    return str.slice(1);
  }
  return str;
}

/**
 * Deduplicate headers by adding (2), (3), etc. suffixes
 */
function deduplicateHeaders(headers: string[]): string[] {
  const seen = new Map<string, number>();
  const result: string[] = [];
  
  for (const header of headers) {
    const trimmed = header.trim();
    if (seen.has(trimmed)) {
      const count = seen.get(trimmed)! + 1;
      seen.set(trimmed, count);
      result.push(`${trimmed} (${count})`);
    } else {
      seen.set(trimmed, 1);
      result.push(trimmed);
    }
  }
  
  return result;
}

/**
 * Strip trailing empty rows from a data array
 */
function stripTrailingEmptyRows(rows: CellValue[][]): CellValue[][] {
  let lastNonEmpty = rows.length - 1;
  
  while (lastNonEmpty >= 0) {
    const row = rows[lastNonEmpty];
    if (!row) {
      lastNonEmpty--;
      continue;
    }
    const isEmpty = row.every(cell => 
      cell === null || cell === undefined || 
      (typeof cell === 'string' && cell.trim() === '')
    );
    
    if (!isEmpty) break;
    lastNonEmpty--;
  }
  
  return rows.slice(0, lastNonEmpty + 1);
}

/**
 * Parse a file (.xlsx, .xls, .csv) into a ParsedWorkbook
 * C1: Parse .xlsx, .xls, .csv in-browser using SheetJS
 */
export async function parseFile(file: File): Promise<ParsedWorkbook> {
  // Capture original ArrayBuffer for Target export clone (C5)
  const original = await file.arrayBuffer();
  
  // Extract file extension
  const fileExtension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  
  // Check for empty file
  if (original.byteLength === 0) {
    throw new EmptyFileError('File is empty.');
  }
  
  // Parse with SheetJS
  const workbook = XLSX.read(original, { 
    type: 'array',
    cellDates: true,  // Parse dates as Date objects
    raw: false        // Get formatted values
  });
  
  if (workbook.SheetNames.length === 0) {
    throw new EmptyFileError('File has no sheets.');
  }
  
  const sheets: ParsedSheet[] = [];
  let hasDuplicateHeaders = false;
  
  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON array
    const jsonData = XLSX.utils.sheet_to_json(worksheet!, { 
      header: 1,
      defval: null,
      raw: false,
      dateNF: 'yyyy-mm-dd'
    }) as CellValue[][];
    
    // Handle empty sheet
    if (jsonData.length === 0) {
      sheets.push({
        name: sheetName,
        headers: [],
        rows: [],
        rowCount: 0
      });
      continue;
    }
    
    // First row is headers
    const headerRow = jsonData[0];
    
    // Convert all header values to strings and strip BOM from first cell
    let headers = (headerRow ?? []).map((h, i) => {
      const str = h === null || h === undefined ? `Column ${i + 1}` : String(h);
      return i === 0 ? stripBOM(str).trim() : str.trim();
    });
    
    // Check for duplicate headers and deduplicate
    const uniqueHeaders = new Set(headers.map(h => h.toLowerCase()));
    if (uniqueHeaders.size !== headers.length) {
      hasDuplicateHeaders = true;
      headers = deduplicateHeaders(headers);
    }
    
    // Extract data rows
    let dataRows = jsonData.slice(1);
    
    // Strip trailing empty rows
    dataRows = stripTrailingEmptyRows(dataRows);
    
    // Align rows to header length
    const rows = dataRows.map(row => {
      const aligned: CellValue[] = new Array(headers.length).fill(null);
      for (let i = 0; i < Math.min(row.length, headers.length); i++) {
        aligned[i] = row[i] ?? null;
      }
      return aligned;
    });
    
    sheets.push({
      name: sheetName,
      headers,
      rows,
      rowCount: rows.length
    });
  }
  
  const result: ParsedWorkbook = {
    fileName: file.name,
    sheets,
    original,
    fileExtension
  };
  
  // Store warning for later (will be shown by UI)
  (result as ParsedWorkbook & { warnings: string[] }).warnings = [];
  if (hasDuplicateHeaders) {
    (result as ParsedWorkbook & { warnings: string[] }).warnings.push(
      'Duplicate headers found and renamed with (2), (3), etc.'
    );
  }
  
  return result;
}

/**
 * Get warnings from parsed workbook (if any)
 */
export function getParseWarnings(workbook: ParsedWorkbook): string[] {
  return (workbook as ParsedWorkbook & { warnings?: string[] }).warnings ?? [];
}
