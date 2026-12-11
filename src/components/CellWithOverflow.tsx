// components/CellWithOverflow.tsx - Truncated cell with tooltip and modal for long values

import { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../lib/i18n';
import type { CellValue } from '../pipeline/types';
import { copyToClipboard } from '../lib/clipboard';

interface CellWithOverflowProps {
  value: CellValue;
  maxLength?: number; // default 40
}

export function CellWithOverflow({ value, maxLength = 40 }: CellWithOverflowProps) {
  const { t } = useTranslation();
  const [showTooltip, setShowTooltip] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const cellRef = useRef<HTMLDivElement>(null);
  
  const strValue = value === null || value === undefined ? '' : String(value);
  const isTruncated = strValue.length > maxLength;
  const displayValue = isTruncated ? strValue.slice(0, maxLength - 3) + '...' : strValue;
  
  const handleMouseEnter = (e: React.MouseEvent) => {
    if (!isTruncated || showModal) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltipPosition({ top: rect.bottom + 4, left: rect.left });
    setShowTooltip(true);
  };
  
  const handleMouseLeave = () => {
    setShowTooltip(false);
  };
  
  const handleExpandClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowModal(true);
    setShowTooltip(false);
  };
  
  const handleCopy = async () => {
    const success = await copyToClipboard(strValue);
    if (success) {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };
  
  const handleModalClose = () => {
    setShowModal(false);
    setCopySuccess(false);
  };
  
  useEffect(() => {
    if (showModal) {
      const handleEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') handleModalClose();
      };
      document.addEventListener('keydown', handleEsc);
      return () => document.removeEventListener('keydown', handleEsc);
    }
  }, [showModal]);
  
  if (!isTruncated) {
    return <span>{displayValue}</span>;
  }
  
  return (
    <>
      <div
        ref={cellRef}
        className="relative inline-flex items-center gap-1"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <span className="truncate">{displayValue}</span>
        <button
          onClick={handleExpandClick}
          className="text-blue-600 hover:text-blue-800 text-xs flex-shrink-0"
          aria-label={t('showFullValue')}
          aria-expanded={showModal}
          type="button"
        >
          ⤢
        </button>
      </div>
      
      {/* Tooltip */}
      {showTooltip && (
        <div
          className="fixed z-50 bg-gray-900 text-white text-sm p-2 rounded shadow-lg max-w-md break-words pointer-events-none"
          style={{ top: tooltipPosition.top, left: tooltipPosition.left }}
        >
          {strValue}
        </div>
      )}
      
      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          onClick={handleModalClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cell-modal-title"
        >
          <div
            className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <h3 id="cell-modal-title" className="text-lg font-semibold">
                {t('showFullValue')}
              </h3>
              <button
                onClick={handleModalClose}
                className="text-gray-500 hover:text-gray-700 text-xl leading-none"
                aria-label={t('closeModal')}
                type="button"
              >
                ✕
              </button>
            </div>
            <div className="mb-4 p-4 bg-gray-50 rounded border border-gray-200 max-h-96 overflow-y-auto break-words whitespace-pre-wrap font-mono text-sm">
              {strValue}
            </div>
            <div className="flex justify-end gap-2 items-center">
              {copySuccess && (
                <span className="text-green-600 text-sm" role="status" aria-live="polite">
                  {t('valueCopied')}
                </span>
              )}
              <button
                onClick={handleCopy}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="button"
              >
                {t('copyValue')}
              </button>
              <button
                onClick={handleModalClose}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                type="button"
              >
                {t('closeModal')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
