// components/SummaryCounters.tsx - Stage 4 summary counters

import { useTranslation } from '../lib/i18n';

interface SummaryCountersProps {
  filledCount: number;
  emptyCount: number;
}

export function SummaryCounters({ filledCount, emptyCount }: SummaryCountersProps) {
  const { t } = useTranslation();
  
  return (
    <div className="flex gap-6" aria-live="polite">
      <div className="flex items-center gap-2">
        <span className="text-2xl font-semibold text-green-600">{filledCount}</span>
        <span className="text-sm text-gray-600">{t('summaryFilled', { n: filledCount })}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-2xl font-semibold text-yellow-600">{emptyCount}</span>
        <span className="text-sm text-gray-600">{t('summaryEmpty', { n: emptyCount })}</span>
      </div>
    </div>
  );
}
