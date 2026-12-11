// components/ConflictPanel.tsx - Stage 3 conflict comparison panel

import { useMemo } from 'react';
import type { ConflictRow } from '../pipeline/types';
import { useTranslation } from '../lib/i18n';
import { CellWithOverflow } from './CellWithOverflow';

interface ConflictPanelProps {
  conflicts: ConflictRow[];
  onChoiceChange: (matchIndex: number, choice: 'keep' | 'overwrite') => void;
  onBulkChoice: (choice: 'keep' | 'overwrite') => void;
}

export function ConflictPanel({
  conflicts,
  onChoiceChange,
  onBulkChoice
}: ConflictPanelProps) {
  const { t } = useTranslation();
  
  const keepCount = useMemo(() => 
    conflicts.filter(c => c.choice === 'keep').length, 
    [conflicts]
  );
  
  const overwriteCount = useMemo(() => 
    conflicts.filter(c => c.choice === 'overwrite').length, 
    [conflicts]
  );

  if (conflicts.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between flex-wrap gap-2">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('conflictHeader', { n: conflicts.length })}
        </h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onBulkChoice('keep')}
            className="px-3 py-1.5 text-sm font-medium rounded-md border border-gray-300 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {t('conflictKeepAll')}
          </button>
          <button
            type="button"
            onClick={() => onBulkChoice('overwrite')}
            className="px-3 py-1.5 text-sm font-medium rounded-md border border-gray-300 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {t('conflictOverwriteAll')}
          </button>
        </div>
      </div>
      
      {/* Counter */}
      <div 
        className="px-4 py-2 bg-gray-50 text-sm text-gray-600"
        aria-live="polite"
      >
        {keepCount} {t('conflictKeep').toLowerCase()} • {overwriteCount} {t('conflictOverwrite').toLowerCase()}
      </div>
      
      {/* Table */}
      <div className="overflow-x-auto max-h-96 overflow-y-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('conflictKeyHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('conflictExistingHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('conflictIncomingHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('conflictActionHeader')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {conflicts.map((conflict, idx) => (
              <tr key={conflict.matchIndex} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  <CellWithOverflow value={conflict.keyRaw} />
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  <CellWithOverflow value={conflict.existingValue} />
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  <CellWithOverflow value={conflict.incomingValue} />
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name={`conflict-${conflict.matchIndex}`}
                        checked={conflict.choice === 'keep'}
                        onChange={() => onChoiceChange(conflict.matchIndex, 'keep')}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-gray-700">{t('conflictKeep')}</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name={`conflict-${conflict.matchIndex}`}
                        checked={conflict.choice === 'overwrite'}
                        onChange={() => onChoiceChange(conflict.matchIndex, 'overwrite')}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-gray-700">{t('conflictOverwrite')}</span>
                    </label>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
