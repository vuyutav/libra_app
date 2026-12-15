// components/ExportBar.tsx - Stage 5 export and copy bar

import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import type { ParsedWorkbook, FinalRow } from '../pipeline/types';
import { buildExportWorkbook, workbookToCSV } from '../pipeline/buildExportWorkbook';
import { copyToClipboard } from '../lib/clipboard';
import { downloadBlob } from '../lib/download';
import { toDisplayString } from '../pipeline/normalize';
import { useTranslation } from '../lib/i18n';
import { useReducedMotion } from '../lib/useReducedMotion';

interface ExportBarProps {
  targetWorkbook: ParsedWorkbook | null;
  finalRows: FinalRow[];
  fillCol: string;
  targetSheetIndex: number;
  fileName: string;
  isExporting: boolean;
  onExportingChange: (exporting: boolean) => void;
  onToast: (message: string, type: 'success' | 'error' | 'warning') => void;
}

const buttonBase = 'inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md focus:ring-2 focus:ring-accent focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';

export function ExportBar({
  targetWorkbook,
  finalRows,
  fillCol,
  targetSheetIndex,
  fileName,
  isExporting,
  onExportingChange,
  onToast
}: ExportBarProps) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [copySuccess, setCopySuccess] = useState(false);
  
  const handleDownloadXLSX = useCallback(async () => {
    if (!targetWorkbook) return;
    
    onExportingChange(true);
    
    try {
      // Small delay to show spinner
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const result = await buildExportWorkbook(
        targetWorkbook, 
        finalRows, 
        fillCol, 
        targetSheetIndex,
        'xlsx'
      );
      
      // Show warning if any
      if (result.warning) {
        onToast(t(result.warning as any), 'warning');
      }
      
      // Download
      const baseName = fileName.replace(/\.[^/.]+$/, '');
      downloadBlob(result.blob, `${baseName}-reconciled.xlsx`);
      
      onToast(t('fileDownloaded'), 'success');
    } catch (err) {
      console.error('Export error:', err);
      onToast(t('exportFailed'), 'error');
    } finally {
      onExportingChange(false);
    }
  }, [targetWorkbook, finalRows, fillCol, targetSheetIndex, fileName, onExportingChange, onToast, t]);
  
  const handleDownloadCSV = useCallback(() => {
    if (!targetWorkbook) return;
    
    try {
      const csv = workbookToCSV(targetWorkbook, targetSheetIndex, finalRows, fillCol);
      
      const baseName = fileName.replace(/\.[^/.]+$/, '');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      downloadBlob(blob, `${baseName}-reconciled.csv`);
      
      onToast(t('csvDownloaded'), 'success');
    } catch (err) {
      console.error('CSV export error:', err);
      onToast(t('csvExportFailed'), 'error');
    }
  }, [targetWorkbook, targetSheetIndex, finalRows, fillCol, fileName, onToast, t]);
  
  const handleCopyColumn = useCallback(async () => {
    // Build newline-separated string of final values
    const values = finalRows
      .map(row => toDisplayString(row.finalValue))
      .join('\n');
    
    const success = await copyToClipboard(values);
    
    if (success) {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
      onToast(t('toastCopied'), 'success');
    } else {
      onToast(t('toastCopyFailed'), 'error');
    }
  }, [finalRows, onToast, t]);
  
  if (!targetWorkbook) {
    return null;
  }

  return (
    <div className="bg-surface-1 border border-border rounded-lg p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        {/* Primary: Download XLSX */}
        <motion.button
          type="button"
          onClick={handleDownloadXLSX}
          disabled={isExporting}
          whileHover={!reducedMotion ? { y: -2 } : {}}
          whileTap={!reducedMotion ? { scale: 0.98 } : {}}
          className={`${buttonBase} ${isExporting ? 'opacity-50 cursor-not-allowed' : 'bg-accent text-text-primary hover:bg-accent-hover hover:shadow-glow'}`}
        >
          {isExporting ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              {t('exporting')}
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              {t('exportXlsx')}
            </>
          )}
        </motion.button>
        
        {/* Secondary: Download CSV */}
        <motion.button
          type="button"
          onClick={handleDownloadCSV}
          disabled={isExporting}
          whileHover={!reducedMotion ? { y: -2 } : {}}
          whileTap={!reducedMotion ? { scale: 0.98 } : {}}
          className={`${buttonBase} ${isExporting ? 'opacity-50 cursor-not-allowed' : 'bg-surface-2 border border-border text-text-secondary hover:bg-surface-3 hover:text-text-primary'}`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          {t('exportCsv')}
        </motion.button>
        
        {/* Tertiary: Copy Final Column */}
        <motion.button
          type="button"
          onClick={handleCopyColumn}
          disabled={isExporting}
          whileHover={!reducedMotion ? { y: -2 } : {}}
          whileTap={!reducedMotion ? { scale: 0.98 } : {}}
          className={`${buttonBase} ${isExporting ? 'opacity-50 cursor-not-allowed' : 'bg-surface-2 border border-border text-text-secondary hover:bg-surface-3 hover:text-text-primary'}`}
        >
          {copySuccess && !reducedMotion ? (
            <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          )}
          {t('copyFinal')}
        </motion.button>
      </div>
    </div>
  );
}
