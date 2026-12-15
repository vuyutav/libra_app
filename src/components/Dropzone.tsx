// components/Dropzone.tsx - Stage 1 file dropzone (reusable L/R)

import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { ParsedWorkbook } from '../pipeline/types';
import { parseFile, getParseWarnings } from '../pipeline/parseFile';
import { useTranslation } from '../lib/i18n';
import { useReducedMotion } from '../lib/useReducedMotion';

interface DropzoneProps {
  side: 'source' | 'target';
  workbook: ParsedWorkbook | null;
  onFileLoad: (workbook: ParsedWorkbook) => void;
  onWarning: (message: string) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}

export function Dropzone({
  side,
  workbook,
  onFileLoad,
  onWarning,
  onError,
  disabled = false
}: DropzoneProps) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const label = side === 'source' ? t('sourceFileLabel') : t('targetFileLabel');

  const handleFile = useCallback(async (file: File) => {
    // Validate file type by extension
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['xlsx', 'xls', 'csv'].includes(ext)) {
      onError(t('errorUnsupportedType'));
      return;
    }

    setIsLoading(true);
    
    try {
      const parsed = await parseFile(file);
      
      // Check for warnings
      const warnings = getParseWarnings(parsed);
      for (const warning of warnings) {
        onWarning(warning);
      }
      
      onFileLoad(parsed);
    } catch (err) {
      if (err instanceof Error) {
        onError(err.message);
      } else {
        onError(t('errorReadFile', { message: 'Unknown error' }));
      }
    } finally {
      setIsLoading(false);
    }
  }, [onFileLoad, onWarning, onError, t]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [disabled, handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleClick = useCallback(() => {
    if (!disabled) {
      inputRef.current?.click();
    }
  }, [disabled]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
    // Reset input so the same file can be selected again
    e.target.value = '';
  }, [handleFile]);

  // Calculate total rows across all sheets
  const getTotalRows = (wb: ParsedWorkbook): number => {
    return wb.sheets.reduce((sum, s) => sum + s.rowCount, 0);
  };

  const baseClasses = `
    rounded-lg p-6 text-center cursor-pointer min-h-[120px] flex flex-col justify-center
    transition-all duration-fast ease-out
  `;

  const dragClasses = isDragging
    ? 'border-accent shadow-glow bg-surface-2'
    : 'border-border hover:border-text-muted';

  const stateClasses = disabled
    ? 'opacity-50 cursor-not-allowed'
    : workbook
      ? 'border-success bg-surface-2'
      : 'border-border bg-surface-1';

  return (
    <motion.div
      className={`${baseClasses} ${dragClasses} ${stateClasses}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      role="button"
      aria-label={t('uploadAriaLabel', { side: side === 'source' ? 'Source' : 'Target' })}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      whileHover={!disabled && !reducedMotion ? { scale: 1.01 } : {}}
      whileTap={!disabled && !reducedMotion ? { scale: 0.98 } : {}}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleInputChange}
        disabled={disabled}
      />
      
      {isLoading ? (
        <div className="flex items-center justify-center gap-2">
          <div className="animate-spin h-5 w-5 border-2 border-accent border-t-transparent rounded-full" />
          <span className="text-text-secondary">{t('loading')}</span>
        </div>
      ) : workbook ? (
        <div className="flex flex-col items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-success" />
          <div className="font-medium text-text-primary">{workbook.fileName}</div>
          <div className="text-sm text-text-muted mt-1">
            {t('fileLoaded', { fileName: workbook.fileName, rowCount: getTotalRows(workbook) })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1">
          <div className="font-medium text-text-primary">{label}</div>
          <div className="text-sm text-text-muted mt-1">
            {t('dropzoneHint')}
          </div>
        </div>
      )}
    </motion.div>
  );
}
