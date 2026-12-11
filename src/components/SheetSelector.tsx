// components/SheetSelector.tsx - Stage 1 sheet selector

import type { ParsedWorkbook } from '../pipeline/types';
import { useTranslation } from '../lib/i18n';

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

  if (!workbook || workbook.sheets.length <= 1) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={`sheet-select-${label}`} className="text-sm font-medium text-gray-700">
        {t('sheetLabel')}:
      </label>
      <select
        id={`sheet-select-${label}`}
        value={sheetIndex}
        onChange={(e) => onSheetChange(Number(e.target.value))}
        className="block rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
      >
        {workbook.sheets.map((sheet, index) => (
          <option key={sheet.name} value={index}>
            {sheet.name} ({sheet.rowCount} {sheet.rowCount === 1 ? 'row' : 'rows'})
          </option>
        ))}
      </select>
    </div>
  );
}
