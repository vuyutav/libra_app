// components/PreviewTable.tsx - Stage 4 virtualized preview table

import { useMemo, useRef } from 'react';
import { motion, cubicBezier } from 'framer-motion';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { FinalRow } from '../pipeline/types';
import { toDisplayString } from '../pipeline/normalize';
import { useTranslation } from '../lib/i18n';
import { CellWithOverflow } from './CellWithOverflow';
import { useReducedMotion } from '../lib/useReducedMotion';

const easeOut = cubicBezier(0.25, 0.46, 0.45, 0.94);
const easeOutExpo = cubicBezier(0.16, 1, 0.3, 1);

const VIRTUALIZATION_THRESHOLD = 200;
const MAX_STAGGER_ROWS = 50;

interface PreviewTableProps {
  rows: FinalRow[];
  showEmptyOnly: boolean;
}

export function PreviewTable({ rows, showEmptyOnly }: PreviewTableProps) {
  const { t } = useTranslation();
  const parentRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  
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
    estimateSize: () => 56,
    overscan: 10
  });

  const staggerDelay = (index: number) => reducedMotion ? 0 : Math.min(index, MAX_STAGGER_ROWS - 1) * 0.03;

  if (displayRows.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.25, ease: easeOut }}
        className="bg-surface-1 border border-border rounded-lg p-8 text-center text-text-secondary"
      >
        {showEmptyOnly ? t('noEmptyRows') : t('noRowsToDisplay')}
      </motion.div>
    );
  }

  // Non-virtualized table for smaller datasets
  if (!shouldVirtualize) {
    return (
      <div className="overflow-x-auto border border-border rounded-lg">
        <table className="min-w-full divide-y divide-border-subtle">
          <thead className="bg-surface-2">
            <tr>
              <th className="w-1 bg-accent flex-shrink-0" />
              <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-tighter">
                {t('previewKeyHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-tighter">
                {t('previewOriginalHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-tighter">
                {t('previewSourceHeader')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-tighter">
                {t('previewFinalHeader')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {displayRows.map((row, idx) => (
              <RowRenderer key={row.targetRowIndex ?? idx} row={row} idx={idx} t={t} delay={staggerDelay(idx)} reducedMotion={reducedMotion} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Virtualized table for large datasets
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      {/* Header — outside the scroll container, never overlaps rows */}
      <div className="bg-surface-2 border-b border-border-subtle flex">
        {/* Left accent strip */}
        <div className="w-1 bg-accent flex-shrink-0" />
        <div className="w-48 px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-tighter flex-shrink-0">
          {t('previewKeyHeader')}
        </div>
        <div className="w-48 px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-tighter flex-shrink-0">
          {t('previewOriginalHeader')}
        </div>
        <div className="w-48 px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-tighter flex-shrink-0">
          {t('previewSourceHeader')}
        </div>
        <div className="flex-1 px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-tighter">
          {t('previewFinalHeader')}
        </div>
      </div>

      {/* Scrollable body — virtualizer coordinates start at 0 here */}
      <div
        ref={parentRef}
        className="overflow-auto custom-scrollbar"
        style={{ height: '500px' }}
      >
        <div
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative'
          }}
        >
          {virtualizer.getVirtualItems().map((virtualRow) => {
            const row = displayRows[virtualRow.index];
            if (!row) return null;

            const isEmpty = toDisplayString(row.finalValue) === '';

            return (
              <motion.div
                key={row.targetRowIndex ?? virtualRow.index}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.3, ease: easeOutExpo, delay: staggerDelay(virtualRow.index) }}
                className={`flex border-b border-border-subtle transition-colors duration-fast ease-out hover:bg-surface-3 ${virtualRow.index % 2 === 0 ? 'bg-surface-2' : 'bg-surface-1'}`}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`
                }}
              >
                {/* Left accent strip */}
                <div className="w-1 bg-accent flex-shrink-0" />
                  <div className="w-48 px-4 py-3 text-sm font-medium text-text-primary flex-shrink-0">
                    <CellWithOverflow value={row.keyRaw} />
                    {/* Status badge */}
                    {row.status === 'matched' && toDisplayString(row.finalValue) !== '' && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-success-muted text-success border border-success/20">
                        {t('badgeFilled')}
                      </span>
                    )}
                    {row.status === 'matched' && toDisplayString(row.finalValue) === '' && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-warning/10 text-warning border border-warning/20">
                        {t('badgeEmpty')}
                      </span>
                    )}
                    {row.status === 'unmatched' && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-warning/10 text-warning border border-warning/20">
                        {t('badgeNoMatch')}
                      </span>
                    )}
                    {row.status === 'source_blank' && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-badge-muted-bg text-text-muted border border-border-subtle">
                        {t('badgeSourceBlank')}
                      </span>
                    )}
                  </div>
                  <div className="w-48 px-4 py-3 text-sm text-text-secondary flex-shrink-0">
                    <CellWithOverflow value={row.targetOriginal} />
                  </div>
                  <div className="w-48 px-4 py-3 text-sm text-text-secondary flex-shrink-0">
                    <CellWithOverflow value={row.sourceValue} />
                  </div>
                <div className={`flex-1 px-4 py-3 text-sm ${
                  isEmpty ? 'bg-warning/10' : 'bg-success/10 font-medium'
                }`}>
                  <CellWithOverflow value={row.finalValue} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Row renderer component
function RowRenderer({ row, idx, t, delay, reducedMotion }: { row: FinalRow; idx: number; t: (key: any) => string; delay: number; reducedMotion: boolean }) {
  const isEmpty = toDisplayString(row.finalValue) === '';
  
  return (
    <motion.tr
      key={row.targetRowIndex ?? idx}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.3,
        ease: easeOutExpo,
        delay,
      }}
      className={`transition-colors duration-fast ease-out ${idx % 2 === 0 ? 'bg-surface-2' : 'bg-surface-1'}`}
    >
      {/* Accent strip */}
      <td className="w-1 bg-accent flex-shrink-0" />
      <td className="px-4 py-3 text-sm font-medium text-text-primary">
        <CellWithOverflow value={row.keyRaw} />
        {/* Status badge */}
        {row.status === 'matched' && toDisplayString(row.finalValue) !== '' && (
          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-success-muted text-success border border-success/20">
            {t('badgeFilled')}
          </span>
        )}
        {row.status === 'matched' && toDisplayString(row.finalValue) === '' && (
          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-warning/10 text-warning border border-warning/20">
            {t('badgeEmpty')}
          </span>
        )}
        {row.status === 'unmatched' && (
          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-warning/10 text-warning border border-warning/20">
            {t('badgeNoMatch')}
          </span>
        )}
        {row.status === 'source_blank' && (
          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-badge-muted-bg text-text-muted border border-border-subtle">
            {t('badgeSourceBlank')}
          </span>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-text-secondary">
        <CellWithOverflow value={row.targetOriginal} />
      </td>
      <td className="px-4 py-3 text-sm text-text-secondary">
        <CellWithOverflow value={row.sourceValue} />
      </td>
      <td className={`px-4 py-3 text-sm ${isEmpty ? 'bg-warning/10' : 'bg-success/10 font-medium'}`}>
        <CellWithOverflow value={row.finalValue} />
      </td>
    </motion.tr>
  );
}
