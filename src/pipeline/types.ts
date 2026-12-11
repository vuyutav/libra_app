// pipeline/types.ts - Core data models for Monthly Reconciler

export type MatchStatus = 'matched' | 'unmatched' | 'source_blank';
export type SortMode = 'original' | 'key_asc';
export type ConflictChoice = 'keep' | 'overwrite';

// CellValue represents any possible cell value from a spreadsheet
// Date is included because SheetJS may return Date objects when cellDates: true
export type CellValue = string | number | boolean | Date | null;

export class EmptyFileError extends Error {
  constructor(message: string = 'File is empty') {
    super(message);
    this.name = 'EmptyFileError';
  }
}

export class MappingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MappingError';
  }
}

export interface ParsedSheet {
  name: string;
  headers: string[];          // row 0, trimmed
  rows: CellValue[][];        // data rows, aligned to headers
  rowCount: number;           // = rows.length
}

export interface ParsedWorkbook {
  fileName: string;
  sheets: ParsedSheet[];
  original: ArrayBuffer;      // for Target export clone (C5)
  fileExtension: string;      // '.xlsx' | '.xls' | '.csv'
}

export interface ColumnMapping {
  sourceKeyCol: string;
  targetKeyCol: string;
  sourceValueCol: string;
  targetFillCol: string;
}

export interface RowMatch {
  targetRowIndex: number;     // index into parsed target rows
  keyRaw: CellValue;
  keyNormalized: string;
  targetOriginal: CellValue;  // existing value in targetFillCol
  sourceValue: CellValue;     // matched source value (or null)
  status: MatchStatus;
  hasConflict: boolean;       // targetOriginal non-empty AND differs (normalized) from sourceValue
}

export interface ConflictRow {
  matchIndex: number;         // index into RowMatch[]
  keyRaw: CellValue;
  existingValue: CellValue;
  incomingValue: CellValue;
  choice: ConflictChoice;     // default 'keep'
}

export interface FinalRow {
  targetRowIndex: number;
  keyRaw: CellValue;
  targetOriginal: CellValue;
  sourceValue: CellValue;
  finalValue: CellValue;
  status: MatchStatus;
}

export interface FinalColumnResult {
  rows: FinalRow[];           // sorted per SortMode
  filledCount: number;        // empty→non-empty transitions
  emptyCount: number;         // still blank
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}
