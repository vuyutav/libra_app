// components/MappingBar.tsx - Stage 2 column mapping bar

import { useCallback, useEffect, useRef } from 'react';
import type { ColumnMapping, SortMode, ParsedWorkbook } from '../pipeline/types';
import { useTranslation } from '../lib/i18n';
import { getColumnLetter, getColumnSample } from '../pipeline/columnUtils';

interface MappingBarProps {
  sourceWorkbook: ParsedWorkbook | null;
  targetWorkbook: ParsedWorkbook | null;
  sourceSheetIndex: number;
  targetSheetIndex: number;
  mapping: ColumnMapping | null;
  sortMode: SortMode;
  onMappingChange: (mapping: ColumnMapping) => void;
  onSortModeChange: (mode: SortMode) => void;
}

export function MappingBar({
  sourceWorkbook,
  targetWorkbook,
  sourceSheetIndex,
  targetSheetIndex,
  mapping,
  sortMode,
  onMappingChange,
  onSortModeChange
}: MappingBarProps) {
  const { t } = useTranslation();
  const sourceSheet = sourceWorkbook?.sheets[sourceSheetIndex];
  const targetSheet = targetWorkbook?.sheets[targetSheetIndex];
  
  const sourceHeaders = sourceSheet?.headers ?? [];
  const targetHeaders = targetSheet?.headers ?? [];
  
  // Debounce mapping changes
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingMappingRef = useRef<ColumnMapping | null>(null);
  
  const debouncedOnMappingChange = useCallback((newMapping: ColumnMapping) => {
    pendingMappingRef.current = newMapping;
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(() => {
      if (pendingMappingRef.current) {
        onMappingChange(pendingMappingRef.current);
      }
    }, 150);
  }, [onMappingChange]);
  
  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);
  
  // Handle individual field changes
  const handleFieldChange = useCallback((field: keyof ColumnMapping, value: string) => {
    const newMapping: ColumnMapping = {
      sourceKeyCol: mapping?.sourceKeyCol ?? sourceHeaders[0] ?? '',
      targetKeyCol: mapping?.targetKeyCol ?? targetHeaders[0] ?? '',
      sourceValueCol: mapping?.sourceValueCol ?? sourceHeaders[1] ?? sourceHeaders[0] ?? '',
      targetFillCol: mapping?.targetFillCol ?? targetHeaders[1] ?? targetHeaders[0] ?? '',
      ...mapping,
      [field]: value
    };
    
    debouncedOnMappingChange(newMapping);
  }, [mapping, sourceHeaders, targetHeaders, debouncedOnMappingChange]);
  
  // Auto-apply mapping when all fields have values
  const isComplete = mapping && 
    mapping.sourceKeyCol && 
    mapping.targetKeyCol && 
    mapping.sourceValueCol && 
    mapping.targetFillCol;
  
  if (!sourceSheet || !targetSheet) {
    return null;
  }
  
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
      {/* Legend */}
      <p className="text-xs text-gray-500 mb-4">{t('columnPickerLegend')}</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Source Identifier Key */}
        <div>
          <label htmlFor="source-key-col" className="block text-sm font-medium text-gray-700 mb-1">
            {t('sourceKeyLabel')}
          </label>
          <select
            id="source-key-col"
            value={mapping?.sourceKeyCol ?? ''}
            onChange={(e) => handleFieldChange('sourceKeyCol', e.target.value)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
          >
            <option value="">{t('emptySample')}</option>
            {sourceHeaders.map((header, i) => {
              const letter = getColumnLetter(i);
              const sample = getColumnSample(sourceSheet, i);
              const display = sample || t('emptySample');
              return (
                <option key={i} value={header}>
                  {letter} — {header} — e.g. {display}
                </option>
              );
            })}
          </select>
        </div>
        
        {/* Target Identifier Key */}
        <div>
          <label htmlFor="target-key-col" className="block text-sm font-medium text-gray-700 mb-1">
            {t('targetKeyLabel')}
          </label>
          <select
            id="target-key-col"
            value={mapping?.targetKeyCol ?? ''}
            onChange={(e) => handleFieldChange('targetKeyCol', e.target.value)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
          >
            <option value="">{t('emptySample')}</option>
            {targetHeaders.map((header, i) => {
              const letter = getColumnLetter(i);
              const sample = getColumnSample(targetSheet, i);
              const display = sample || t('emptySample');
              return (
                <option key={i} value={header}>
                  {letter} — {header} — e.g. {display}
                </option>
              );
            })}
          </select>
        </div>
        
        {/* Source Value Column */}
        <div>
          <label htmlFor="source-value-col" className="block text-sm font-medium text-gray-700 mb-1">
            {t('sourceValueLabel')}
          </label>
          <select
            id="source-value-col"
            value={mapping?.sourceValueCol ?? ''}
            onChange={(e) => handleFieldChange('sourceValueCol', e.target.value)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
          >
            <option value="">{t('emptySample')}</option>
            {sourceHeaders.map((header, i) => {
              const letter = getColumnLetter(i);
              const sample = getColumnSample(sourceSheet, i);
              const display = sample || t('emptySample');
              return (
                <option key={i} value={header}>
                  {letter} — {header} — e.g. {display}
                </option>
              );
            })}
          </select>
        </div>
        
        {/* Target Column to Fill */}
        <div>
          <label htmlFor="target-fill-col" className="block text-sm font-medium text-gray-700 mb-1">
            {t('targetFillLabel')}
          </label>
          <select
            id="target-fill-col"
            value={mapping?.targetFillCol ?? ''}
            onChange={(e) => handleFieldChange('targetFillCol', e.target.value)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
          >
            <option value="">{t('emptySample')}</option>
            {targetHeaders.map((header, i) => {
              const letter = getColumnLetter(i);
              const sample = getColumnSample(targetSheet, i);
              const display = sample || t('emptySample');
              return (
                <option key={i} value={header}>
                  {letter} — {header} — e.g. {display}
                </option>
              );
            })}
          </select>
        </div>
      </div>
      
      {/* Sort Toggle */}
      <div className="border-t border-gray-200 pt-4">
        <label htmlFor="sort-mode" className="block text-sm font-medium text-gray-700 mb-1">
          {t('sortLabel')}
        </label>
        <select
          id="sort-mode"
          value={sortMode}
          onChange={(e) => onSortModeChange(e.target.value as SortMode)}
          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
        >
          <option value="original">{t('sortOriginal')}</option>
          <option value="key_asc">{t('sortKeyAsc')}</option>
        </select>
      </div>
      
      {/* Status indicator */}
      {isComplete && (
        <div className="mt-4 flex items-center gap-2 text-sm text-green-600">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          {t('mappingConfigured')}
        </div>
      )}
    </div>
  );
}
