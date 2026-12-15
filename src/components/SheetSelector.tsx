// components/SheetSelector.tsx - Stage 1 sheet selector

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { ParsedWorkbook } from '../pipeline/types';
import { useTranslation } from '../lib/i18n';
import { useReducedMotion } from '../lib/useReducedMotion';

interface SheetSelectorProps {
  label: string;
  workbook: ParsedWorkbook | null;
  sheetIndex: number;
  onSheetChange: (index: number) => void;
}

export function SheetSelector({
  label,
  workbook,
  sheetIndex,
  onSheetChange
}: SheetSelectorProps) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);

  if (!workbook || workbook.sheets.length <= 1) {
    return null;
  }

  const chevronRotation = reducedMotion ? 0 : (isOpen ? 180 : 0);

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={`sheet-select-${label}`} className="text-xs font-medium text-text-secondary tracking-tight">
        {t('sheetLabel')}:{ ' ' }
      </label>
      <div className="relative">
        <select
          id={`sheet-select-${label}`}
          value={sheetIndex}
          onChange={(e) => onSheetChange(Number(e.target.value))}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          className="bg-surface-2 border border-border rounded-md px-3 py-2 text-sm text-text-primary focus:ring-2 focus:ring-accent focus:outline-none appearance-none cursor-pointer"
        >
          {workbook.sheets.map((sheet, index) => (
            <option key={sheet.name} value={index}>
              {sheet.name} ({sheet.rowCount} {sheet.rowCount === 1 ? 'row' : 'rows'})
            </option>
          ))}
        </select>
        <motion.div
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-accent"
          animate={{ rotate: chevronRotation }}
          transition={{
            type: reducedMotion ? false : 'spring',
            stiffness: 300,
            damping: 30,
            duration: reducedMotion ? 0 : undefined,
          }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
