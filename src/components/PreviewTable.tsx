// components/PreviewTable.tsx - Stage 4 virtualized preview table

import { useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { FinalRow } from '../pipeline/types';
import { toDisplayString } from '../pipeline/normalize';
import { useTranslation } from '../lib/i18n';
import { CellWithOverflow } from './CellWithOverflow';

const VIRTUALIZATION_THRESHOLD = 200;

interface PreviewTableProps {
  rows: FinalRow[];
  showEmptyOnly: boolean;
}

export function PreviewTable({ rows, showEmptyOnly }: PreviewTableProps) {
  const { t } = useTranslation();
  const parentRef = useRef<HTMLDivElement>(null);
  
  // Filter rows if needed
  const displayRows = useMemo(() => {
    if (!showEmptyOnly) return rows;
    
    return rows.filter(row => {
      const finalValue = toDisplayString(row.finalValue);
      return finalValue === '';
    });
  }, [rows, showEmptyOnly]);
  
  const shouldVirtualize = displayRows.length > VIRTUALIZATION_THRESHOLD;
  
  // Virtualizer for large datasets
  const virtualizer = useVirtualizer({
    count: displayRows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 10
  });

  if (displayRows.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center text-gray-500">
        {showEmptyOnly ? t('noEmptyRows') : t('noRowsToDisplay')}
      </div>
    );
  }

  // Non-virtualized table for smaller datasets
  if (!shouldVirtualize) {
    return (
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('previewKeyHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('previewOriginalHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('previewSourceHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('previewFinalHeader')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {displayRows.map((row, idx) => (
              <RowRenderer key={row.targetRowIndex} row={row} idx={idx} t={t} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Virtualized table for large datasets
  return (
    <div 
      ref={parentRef}
      className="overflow-auto border border-gray-200 rounded-lg custom-scrollbar"
      style={{ height: '500px' }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative'
        }}
      >
        {/* Sticky header */}
        <div className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200 flex">
          <div className="w-48 px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider flex-shrink-0">
            {t('previewKeyHeader')}
          </div>
          <div className="w-48 px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider flex-shrink-0">
            {t('previewOriginalHeader')}
          </div>
          <div className="w-48 px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider flex-shrink-0">
            {t('previewSourceHeader')}
          </div>
          <div className="flex-1 px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
            {t('previewFinalHeader')}
          </div>
        </div>
        
        {/* Virtual rows */}
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const row = displayRows[virtualRow.index];
          if (!row) return null;
          
          const isEmpty = toDisplayString(row.finalValue) === '';
          
          return (
            <div
              key={row.targetRowIndex}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start + 40}px)` // +40 for header
              }}
              className={`flex border-b border-gray-100 ${virtualRow.index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
            >
              <div className="w-48 px-4 py-3 text-sm font-medium text-gray-900 flex-shrink-0">
                <CellWithOverflow value={row.keyRaw} />
                {row.status === 'unmatched' && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                    {t('badgeNoMatch')}
                  </span>
                )}
                {row.status === 'source_blank' && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                    {t('badgeSourceBlank')}
                  </span>
                )}
              </div>
              <div className="w-48 px-4 py-3 text-sm text-gray-700 flex-shrink-0">
                <CellWithOverflow value={row.targetOriginal} />
              </div>
              <div className="w-48 px-4 py-3 text-sm text-gray-700 flex-shrink-0">
                <CellWithOverflow value={row.sourceValue} />
              </div>
              <div className={`flex-1 px-4 py-3 text-sm ${
                isEmpty ? 'bg-yellow-100' : 'bg-green-50 font-medium'
              }`}>
                <CellWithOverflow value={row.finalValue} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Row renderer component
function RowRenderer({ row, idx, t }: { row: FinalRow; idx: number; t: (key: any) => string }) {
  const isEmpty = toDisplayString(row.finalValue) === '';
  
  return (
    <tr className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
      <td className="px-4 py-3 text-sm font-medium text-gray-900">
        <CellWithOverflow value={row.keyRaw} />
        {row.status === 'unmatched' && (
          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
            {t('badgeNoMatch')}
          </span>
        )}
        {row.status === 'source_blank' && (
          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
            {t('badgeSourceBlank')}
          </span>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-gray-700">
        <CellWithOverflow value={row.targetOriginal} />
      </td>
      <td className="px-4 py-3 text-sm text-gray-700">
        <CellWithOverflow value={row.sourceValue} />
      </td>
      <td className={`px-4 py-3 text-sm ${isEmpty ? 'bg-yellow-100' : 'bg-green-50 font-medium'}`}>
        <CellWithOverflow value={row.finalValue} />
      </td>
    </tr>
  );
}
