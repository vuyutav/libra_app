// state/appReducer.ts - Pipeline state machine + actions

import type { 
  ParsedWorkbook, 
  ColumnMapping, 
  RowMatch, 
  ConflictRow, 
  FinalRow,
  SortMode
} from '../pipeline/types';
import { matchRows } from '../pipeline/matchRows';
import { detectConflicts } from '../pipeline/detectConflicts';
import { applyDecisions } from '../pipeline/applyDecisions';
import { sortRows } from '../pipeline/sortRows';

// State shape
export interface AppState {
  // Stage 1: File loading
  sourceWorkbook: ParsedWorkbook | null;
  targetWorkbook: ParsedWorkbook | null;
  sourceSheetIndex: number;
  targetSheetIndex: number;
  
  // Stage 2: Column mapping
  mapping: ColumnMapping | null;
  sortMode: SortMode;
  
  // Stage 3: Conflicts
  matches: RowMatch[];
  conflicts: ConflictRow[];
  
  // Stage 4: Preview
  finalRows: FinalRow[];
  showEmptyOnly: boolean;
  
  // UI state
  currentStage: 1 | 2 | 3 | 4 | 5;
  isProcessing: boolean;
  isExporting: boolean;
  warnings: string[];
  
  // Counts
  filledCount: number;
  emptyCount: number;
}

// Initial state
export const initialState: AppState = {
  sourceWorkbook: null,
  targetWorkbook: null,
  sourceSheetIndex: 0,
  targetSheetIndex: 0,
  mapping: null,
  sortMode: 'original',
  matches: [],
  conflicts: [],
  finalRows: [],
  showEmptyOnly: false,
  currentStage: 1,
  isProcessing: false,
  isExporting: false,
  warnings: [],
  filledCount: 0,
  emptyCount: 0
};

// Action types
export type AppAction =
  | { type: 'SET_SOURCE_WORKBOOK'; payload: ParsedWorkbook }
  | { type: 'SET_TARGET_WORKBOOK'; payload: ParsedWorkbook }
  | { type: 'SET_SOURCE_SHEET'; payload: number }
  | { type: 'SET_TARGET_SHEET'; payload: number }
  | { type: 'SET_MAPPING'; payload: ColumnMapping }
  | { type: 'SET_SORT_MODE'; payload: SortMode }
  | { type: 'UPDATE_CONFLICT_CHOICE'; payload: { matchIndex: number; choice: 'keep' | 'overwrite' } }
  | { type: 'BULK_CONFLICT_CHOICE'; payload: 'keep' | 'overwrite' }
  | { type: 'TOGGLE_SHOW_EMPTY_ONLY' }
  | { type: 'SET_STAGE'; payload: 1 | 2 | 3 | 4 | 5 }
  | { type: 'SET_PROCESSING'; payload: boolean }
  | { type: 'SET_EXPORTING'; payload: boolean }
  | { type: 'ADD_WARNING'; payload: string }
  | { type: 'CLEAR_WARNINGS' }
  | { type: 'RESET' }
  | { type: 'RECOMPUTE' };

// Helper to recompute derived state
function recompute(state: AppState): AppState {
  if (!state.sourceWorkbook || !state.targetWorkbook || !state.mapping) {
    return {
      ...state,
      matches: [],
      conflicts: [],
      finalRows: [],
      filledCount: 0,
      emptyCount: 0
    };
  }
  
  const sourceSheet = state.sourceWorkbook.sheets[state.sourceSheetIndex] ?? null;
  const targetSheet = state.targetWorkbook.sheets[state.targetSheetIndex] ?? null;
  
  if (!sourceSheet || !targetSheet) {
    return {
      ...state,
      matches: [],
      conflicts: [],
      finalRows: [],
      filledCount: 0,
      emptyCount: 0
    };
  }
  
  // Run the pipeline
  const matches = matchRows(targetSheet, sourceSheet, state.mapping);
  const conflicts = detectConflicts(matches);
  const finalRows = sortRows(applyDecisions(matches, conflicts), state.sortMode);
  
  // Calculate counts
  let filledCount = 0;
  let emptyCount = 0;
  
  for (const row of finalRows) {
    const hadValue = row.targetOriginal !== null && 
                     row.targetOriginal !== undefined && 
                     String(row.targetOriginal).trim() !== '';
    const hasValue = row.finalValue !== null && 
                     row.finalValue !== undefined && 
                     String(row.finalValue).trim() !== '';
    
    if (hasValue) {
      if (!hadValue) {
        filledCount++;
      }
    } else {
      emptyCount++;
    }
  }
  
  return {
    ...state,
    matches,
    conflicts,
    finalRows,
    filledCount,
    emptyCount
  };
}

// Reducer
export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SOURCE_WORKBOOK':
      return recompute({
        ...initialState,
        sourceWorkbook: action.payload,
        targetWorkbook: state.targetWorkbook,
        targetSheetIndex: state.targetSheetIndex,
        currentStage: state.targetWorkbook ? 2 : 1
      });
    
    case 'SET_TARGET_WORKBOOK':
      return recompute({
        ...initialState,
        targetWorkbook: action.payload,
        sourceWorkbook: state.sourceWorkbook,
        sourceSheetIndex: state.sourceSheetIndex,
        currentStage: state.sourceWorkbook ? 2 : 1
      });
    
    case 'SET_SOURCE_SHEET':
      return recompute({
        ...state,
        sourceSheetIndex: action.payload,
        mapping: null // Reset mapping when sheet changes
      });
    
    case 'SET_TARGET_SHEET':
      return recompute({
        ...state,
        targetSheetIndex: action.payload,
        mapping: null
      });
    
    case 'SET_MAPPING':
      return recompute({
        ...state,
        mapping: action.payload,
        currentStage: 3
      });
    
    case 'SET_SORT_MODE':
      return recompute({
        ...state,
        sortMode: action.payload
      });
    
    case 'UPDATE_CONFLICT_CHOICE': {
      const newConflicts = state.conflicts.map(c => 
        c.matchIndex === action.payload.matchIndex
          ? { ...c, choice: action.payload.choice }
          : c
      );
      return recompute({
        ...state,
        conflicts: newConflicts
      });
    }
    
    case 'BULK_CONFLICT_CHOICE': {
      const newConflicts = state.conflicts.map(c => ({
        ...c,
        choice: action.payload
      }));
      return recompute({
        ...state,
        conflicts: newConflicts,
        currentStage: 4
      });
    }
    
    case 'TOGGLE_SHOW_EMPTY_ONLY':
      return {
        ...state,
        showEmptyOnly: !state.showEmptyOnly
      };
    
    case 'SET_STAGE':
      return {
        ...state,
        currentStage: action.payload
      };
    
    case 'SET_PROCESSING':
      return {
        ...state,
        isProcessing: action.payload
      };
    
    case 'SET_EXPORTING':
      return {
        ...state,
        isExporting: action.payload
      };
    
    case 'ADD_WARNING':
      if (state.warnings.includes(action.payload)) {
        return state;
      }
      return {
        ...state,
        warnings: [...state.warnings, action.payload]
      };
    
    case 'CLEAR_WARNINGS':
      return {
        ...state,
        warnings: []
      };
    
    case 'RESET':
      return initialState;
    
    case 'RECOMPUTE':
      return recompute(state);
    
    default:
      return state;
  }
}
