// pipeline/buildExportWorkbook.ts - C7: Build export workbook from final rows

import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import type { ParsedWorkbook, FinalRow } from './types';

export interface ExportResult {
  blob: Blob;
  warning?: 'warnLegacyXls' | 'errorExportFallback';
}

/**
 * Build an export workbook by cloning original Target and mutating only the fill column
 * Uses ExcelJS for .xlsx to preserve formatting, SheetJS fallback for .xls/.csv
 */
export async function buildExportWorkbook(
  originalTarget: ParsedWorkbook,
  finalRows: FinalRow[],
  fillCol: string,
  targetSheetIndex: number,
  format: 'xlsx' | 'csv'
): Promise<ExportResult> {
  // Path A: .xlsx Target with ExcelJS (preserves formatting)
  if (format === 'xlsx' && originalTarget.fileExtension === '.xlsx') {
    try {
      return await buildExcelJSExport(originalTarget, finalRows, fillCol, targetSheetIndex);
    } catch (err) {
      // Fallback to SheetJS if ExcelJS fails
      console.error('ExcelJS export failed, falling back to SheetJS:', err);
      return {
        blob: buildSheetJSExport(originalTarget, finalRows, fillCol, targetSheetIndex, 'xlsx'),
        warning: 'errorExportFallback'
      };
    }
  }
  
  // Path B: .xls legacy (SheetJS only, no formatting preserved)
  if (format === 'xlsx' && originalTarget.fileExtension === '.xls') {
    return {
      blob: buildSheetJSExport(originalTarget, finalRows, fillCol, targetSheetIndex, 'xlsx'),
      warning: 'warnLegacyXls'
    };
  }
  
  // Path C: CSV export (no formatting)
  if (format === 'csv') {
    return {
      blob: buildSheetJSExport(originalTarget, finalRows, fillCol, targetSheetIndex, 'csv')
    };
  }
  
  // Default: SheetJS
  return {
    blob: buildSheetJSExport(originalTarget, finalRows, fillCol, targetSheetIndex, format)
  };
}

/**
 * ExcelJS export - preserves all formatting for .xlsx files
 */
async function buildExcelJSExport(
  originalTarget: ParsedWorkbook,
  finalRows: FinalRow[],
  fillCol: string,
  targetSheetIndex: number
): Promise<ExportResult> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(originalTarget.original);
  
  const targetSheet = originalTarget.sheets[targetSheetIndex] ?? originalTarget.sheets[0];
  if (!targetSheet) {
    throw new Error('No target sheet available');
  }
  
  const sheetName = targetSheet.name;
  const worksheet = workbook.getWorksheet(sheetName);
  if (!worksheet) {
    throw new Error(`Sheet ${sheetName} not found in workbook`);
  }
  
  // Find fill column index (1-indexed in ExcelJS)
  const headerRow = worksheet.getRow(1);
  let fillColIndex = -1;
  
  headerRow.eachCell((cell, colNumber) => {
    if (String(cell.value ?? '').trim() === fillCol) {
      fillColIndex = colNumber;
    }
  });
  
  if (fillColIndex === -1) {
    throw new Error(`Column ${fillCol} not found in target sheet`);
  }
  
  // Write final values into fill column only
  for (const row of finalRows) {
    // ExcelJS uses 1-based row indexing, and row 1 is the header
    const excelRowIndex = row.targetRowIndex + 2; // +1 for 0-based to 1-based, +1 for header row
    const cell = worksheet.getRow(excelRowIndex).getCell(fillColIndex);
    cell.value = row.finalValue;
  }
  
  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();
  
  return {
    blob: new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
  };
}

/**
 * SheetJS export - fallback for .xls and .csv
 */
function buildSheetJSExport(
  originalTarget: ParsedWorkbook,
  finalRows: FinalRow[],
  fillCol: string,
  targetSheetIndex: number,
  format: 'xlsx' | 'csv'
): Blob {
  // Re-read the original workbook to get a fresh copy
  const workbook = XLSX.read(originalTarget.original, { 
    type: 'array',
    cellDates: true,
    raw: false
  });
  
  const targetSheet = originalTarget.sheets[targetSheetIndex] ?? originalTarget.sheets[0];
  if (!targetSheet) {
    throw new Error('No target sheet available');
  }
  
  const sheetName = targetSheet.name;
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    throw new Error(`Sheet ${sheetName} not found in workbook`);
  }
  
  const fillColIndex = targetSheet.headers.indexOf(fillCol);
  if (fillColIndex === -1) {
    throw new Error(`Column ${fillCol} not found in target sheet`);
  }
  
  // Update each cell in the fill column (row 2 onwards, 1-indexed)
  for (const row of finalRows) {
    const cellAddress = XLSX.utils.encode_cell({ r: row.targetRowIndex + 1, c: fillColIndex });
    
    // Set the cell value
    if (!worksheet[cellAddress]) {
      worksheet[cellAddress] = { t: 's', v: '' };
    }
    
    const cell = worksheet[cellAddress];
    if (cell) {
      if (row.finalValue === null || row.finalValue === undefined) {
        cell.v = '';
        cell.t = 's';
      } else if (typeof row.finalValue === 'number') {
        cell.v = row.finalValue;
        cell.t = 'n';
      } else if (typeof row.finalValue === 'boolean') {
        cell.v = row.finalValue;
        cell.t = 'b';
      } else if (row.finalValue instanceof Date) {
        cell.v = row.finalValue;
        cell.t = 'd';
      } else {
        cell.v = String(row.finalValue);
        cell.t = 's';
      }
    }
  }
  
  // Update the range if needed
  const range = XLSX.utils.decode_range(worksheet['!ref'] ?? 'A1');
  const maxRow = Math.max(range.e.r, finalRows.length + 1);
  range.e.r = maxRow;
  worksheet['!ref'] = XLSX.utils.encode_range(range);
  
  // Write output
  if (format === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    return new Blob([csv], { type: 'text/csv;charset=utf-8' });
  } else {
    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
  }
}

/**
 * Convert workbook to CSV string with final values applied
 */
export function workbookToCSV(
  originalTarget: ParsedWorkbook,
  targetSheetIndex: number,
  finalRows: FinalRow[],
  fillCol: string
): string {
  const targetSheet = originalTarget.sheets[targetSheetIndex] ?? originalTarget.sheets[0];
  if (!targetSheet) {
    return '';
  }
  
  // Build CSV with headers
  const headers = targetSheet.headers;
  const lines: string[] = [headers.map(h => escapeCSVField(h)).join(',')];
  
  // Build rows with final values
  const fillColIndex = headers.indexOf(fillCol);
  
  for (const finalRow of finalRows) {
    const originalRow = targetSheet.rows[finalRow.targetRowIndex];
    if (!originalRow) continue;
    
    const row = [...originalRow];
    if (fillColIndex !== -1) {
      row[fillColIndex] = finalRow.finalValue;
    }
    
    lines.push(row.map(cell => escapeCSVField(cell)).join(','));
  }
  
  return lines.join('\n');
}

/**
 * Escape a field for CSV output
 */
function escapeCSVField(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  
  if (value instanceof Date) {
    return value.toISOString();
  }
  
  const str = String(value);
  
  // If contains comma, quote, or newline, wrap in quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  
  return str;
}
