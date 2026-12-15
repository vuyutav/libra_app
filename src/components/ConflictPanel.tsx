// components/ConflictPanel.tsx - Stage 3 conflict comparison panel

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { ConflictRow } from '../pipeline/types';
import { useTranslation } from '../lib/i18n';
import { CellWithOverflow } from './CellWithOverflow';
import { useReducedMotion } from '../lib/useReducedMotion';

interface ConflictPanelProps {
  conflicts: ConflictRow[];
  onChoiceChange: (matchIndex: number, choice: 'keep' | 'overwrite') => void;
  onBulkChoice: (choice: 'keep' | 'overwrite') => void;
}

const pressScale = {
  whileTap: { scale: 0.98 },
  whileHover: { y: -2 },
};

export function ConflictPanel({
  conflicts,
  onChoiceChange,
  onBulkChoice
}: ConflictPanelProps) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  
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
    <div className="bg-surface-1 border border-border rounded-lg shadow-md">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between flex-wrap gap-2">
        <h3 className="text-lg font-semibold text-text-primary">
          {t('conflictHeader', { n: conflicts.length })}
        </h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onBulkChoice('keep')}
            className="px-3 py-1.5 text-sm font-medium rounded-md border border-success bg-success/10 text-success hover:bg-success/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-1 transition-colors duration-fast ease-out"
          >
            {t('conflictKeepAll')}
          </button>
          <button
            type="button"
            onClick={() => onBulkChoice('overwrite')}
            className="px-3 py-1.5 text-sm font-medium rounded-md border border-danger bg-danger/10 text-danger hover:bg-danger/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-1 transition-colors duration-fast ease-out"
          >
            {t('conflictOverwriteAll')}
          </button>
        </div>
      </div>
      
      {/* Counter */}
      <div 
        className="px-4 py-2 bg-surface-2 text-sm text-text-secondary"
        aria-live="polite"
      >
        {keepCount} {t('conflictKeep').toLowerCase()} • {overwriteCount} {t('conflictOverwrite').toLowerCase()}
      </div>
      
      {/* Table */}
      <div className="overflow-x-auto max-h-96 overflow-y-auto">
        <table className="min-w-full divide-y divide-border-subtle">
          <thead className="bg-surface-2 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-tighter">
                {t('conflictKeyHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-tighter">
                {t('conflictExistingHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-tighter relative">
                {t('conflictIncomingHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-tighter">
                {t('conflictActionHeader')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {conflicts.map((conflict, idx) => (
              <motion.tr
                key={conflict.matchIndex}
                initial="hidden"
                animate="visible"
                transition={{
                  delay: reducedMotion ? 0 : Math.min(idx, 49) * 0.03,
                }}
                className={`transition-colors duration-fast ease-out ${idx % 2 === 0 ? 'bg-surface-2' : 'bg-surface-1'}`}
              >
                <td className="px-4 py-3 text-sm font-medium text-text-primary">
                  <CellWithOverflow value={conflict.keyRaw} />
                </td>
                <td className="px-4 py-3 text-sm text-text-secondary">
                  <CellWithOverflow value={conflict.existingValue} />
                </td>
                <td className="px-4 py-3 text-sm text-text-secondary relative">
                  <div className="w-1 bg-accent h-full absolute left-0 top-0 bottom-0" />
                  <CellWithOverflow value={conflict.incomingValue} />
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex items-center gap-4">
                    <motion.label
                      {...(!reducedMotion ? pressScale : {})}
                      className="flex items-center gap-1.5 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name={`conflict-${conflict.matchIndex}`}
                        checked={conflict.choice === 'keep'}
                        onChange={() => onChoiceChange(conflict.matchIndex, 'keep')}
                        className="h-4 w-4 text-success focus:ring-success"
                      />
                      <span className="text-success">{t('conflictKeep')}</span>
                    </motion.label>
                    <motion.label
                      {...(!reducedMotion ? pressScale : {})}
                      className="flex items-center gap-1.5 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name={`conflict-${conflict.matchIndex}`}
                        checked={conflict.choice === 'overwrite'}
                        onChange={() => onChoiceChange(conflict.matchIndex, 'overwrite')}
                        className="h-4 w-4 text-danger focus:ring-danger"
                      />
                      <span className="text-danger">{t('conflictOverwrite')}</span>
                    </motion.label>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
