// components/CellWithOverflow.tsx - Truncated cell with tooltip and modal for long values

import { useState, useRef, useEffect } from 'react';
import { motion, cubicBezier } from 'framer-motion';
import { useTranslation } from '../lib/i18n';
import type { CellValue } from '../pipeline/types';
import { copyToClipboard } from '../lib/clipboard';
import { useReducedMotion } from '../lib/useReducedMotion';

const easeOut = cubicBezier(0.25, 0.46, 0.45, 0.94);

interface CellWithOverflowProps {
  value: CellValue;
  maxLength?: number; // default 40
}

export function CellWithOverflow({ value, maxLength = 40 }: CellWithOverflowProps) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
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
          className="text-accent hover:text-accent-hover text-xs flex-shrink-0 transition-colors duration-fast ease-out"
          aria-label={t('showFullValue')}
          aria-expanded={showModal}
          type="button"
        >
          ⤢
        </button>
      </div>
      
      {/* Tooltip */}
      {showTooltip && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.15, ease: easeOut }}
          className="fixed z-50 bg-surface-3 border border-border text-text-primary text-sm p-2 rounded-lg shadow-lg max-w-md break-words pointer-events-auto"
          style={{ top: tooltipPosition.top, left: tooltipPosition.left }}
        >
          {strValue}
        </motion.div>
      )}
      
      {/* Modal */}
      {showModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.25,
            ease: easeOut,
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={handleModalClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cell-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{
              duration: reducedMotion ? 0 : 0.25,
              ease: easeOut,
            }}
            className="bg-surface-1 border border-border rounded-xl shadow-lg p-6 max-w-2xl w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <h3 id="cell-modal-title" className="text-lg font-semibold text-text-primary">
                {t('showFullValue')}
              </h3>
              <button
                onClick={handleModalClose}
                className="text-text-muted hover:text-text-primary text-accent text-xl leading-none focus:ring-2 focus:ring-accent focus:outline-none"
                aria-label={t('closeModal')}
                type="button"
              >
                ✕
              </button>
            </div>
            <div className="mb-4 p-4 bg-surface-2 rounded border border-border-subtle max-h-96 overflow-y-auto break-words whitespace-pre-wrap font-mono text-sm text-text-secondary">
              {strValue}
            </div>
            <div className="flex justify-end gap-2 items-center">
              {copySuccess && (
                <span className="text-success text-sm" role="status" aria-live="polite">
                  {t('valueCopied')}
                </span>
              )}
              <button
                onClick={handleCopy}
                className="px-4 py-2 bg-accent text-text-primary rounded-md hover:bg-accent-hover hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-fast ease-out"
                type="button"
              >
                {t('copyValue')}
              </button>
              <button
                onClick={handleModalClose}
                className="px-4 py-2 bg-surface-2 border border-border text-text-primary rounded-md hover:bg-surface-3 focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-fast ease-out"
                type="button"
              >
                {t('closeModal')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
