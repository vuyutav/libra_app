// components/Dropzone.tsx - Stage 1 file dropzone (reusable L/R)

import { useCallback, useRef, useState } from 'react';
import type { ParsedWorkbook } from '../pipeline/types';
import { parseFile, getParseWarnings } from '../pipeline/parseFile';
import { useTranslation } from '../lib/i18n';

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

  return (
    <div
      className={`
        border-2 border-dashed rounded-lg p-6 text-center cursor-pointer
        transition-colors duration-200 min-h-[120px] flex flex-col justify-center
        ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${workbook ? 'border-green-500 bg-green-50' : ''}
      `}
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
          <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full" />
          <span className="text-gray-600">{t('loading')}</span>
        </div>
      ) : workbook ? (
        <div>
          <div className="font-medium text-gray-900">{workbook.fileName}</div>
          <div className="text-sm text-gray-500 mt-1">
            {t('fileLoaded', { fileName: workbook.fileName, rowCount: getTotalRows(workbook) })}
          </div>
        </div>
      ) : (
        <div>
          <div className="font-medium text-gray-700">{label}</div>
          <div className="text-sm text-gray-500 mt-1">
            {t('dropzoneHint')}
          </div>
        </div>
      )}
    </div>
  );
}
