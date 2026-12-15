// App.tsx - Stage orchestrator (reducer host)

import { useReducer, useCallback, useState } from 'react';
import type { ParsedWorkbook, ColumnMapping, SortMode, ToastMessage } from './pipeline/types';
import { appReducer, initialState } from './state/appReducer';
import { Dropzone } from './components/Dropzone';
import { SheetSelector } from './components/SheetSelector';
import { MappingBar } from './components/MappingBar';
import { ConflictPanel } from './components/ConflictPanel';
import { PreviewTable } from './components/PreviewTable';
import { SummaryCounters } from './components/SummaryCounters';
import { ExportBar } from './components/ExportBar';
import { Toast } from './components/Toast';
import { LanguageProvider, useTranslation } from './lib/i18n';
import { motion, AnimatePresence, cubicBezier } from 'framer-motion';
import { useReducedMotion } from './lib/useReducedMotion';

const easeOutExpo = cubicBezier(0.16, 1, 0.3, 1);

function AppContent() {
  const { t, lang, setLang } = useTranslation();
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const reducedMotion = useReducedMotion();

  // Toast helpers
  const addToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // File handlers
  const handleSourceLoad = useCallback((workbook: ParsedWorkbook) => {
    dispatch({ type: 'SET_SOURCE_WORKBOOK', payload: workbook });
  }, []);

  const handleTargetLoad = useCallback((workbook: ParsedWorkbook) => {
    dispatch({ type: 'SET_TARGET_WORKBOOK', payload: workbook });
  }, []);

  // Sheet handlers
  const handleSourceSheetChange = useCallback((index: number) => {
    dispatch({ type: 'SET_SOURCE_SHEET', payload: index });
  }, []);

  const handleTargetSheetChange = useCallback((index: number) => {
    dispatch({ type: 'SET_TARGET_SHEET', payload: index });
  }, []);

  // Mapping handler
  const handleMappingChange = useCallback((mapping: ColumnMapping) => {
    dispatch({ type: 'SET_MAPPING', payload: mapping });
  }, []);

  // Sort mode handler
  const handleSortModeChange = useCallback((mode: SortMode) => {
    dispatch({ type: 'SET_SORT_MODE', payload: mode });
  }, []);

  // Conflict handlers
  const handleConflictChoice = useCallback((matchIndex: number, choice: 'keep' | 'overwrite') => {
    dispatch({ type: 'UPDATE_CONFLICT_CHOICE', payload: { matchIndex, choice } });
  }, []);

  const handleBulkConflictChoice = useCallback((choice: 'keep' | 'overwrite') => {
    dispatch({ type: 'BULK_CONFLICT_CHOICE', payload: choice });
  }, []);

  // Filter toggle
  const handleToggleEmptyOnly = useCallback(() => {
    dispatch({ type: 'TOGGLE_SHOW_EMPTY_ONLY' });
  }, []);

  // Export handlers
  const handleExportingChange = useCallback((exporting: boolean) => {
    dispatch({ type: 'SET_EXPORTING', payload: exporting });
  }, []);

  const handleToast = useCallback((message: string, type: 'success' | 'error' | 'warning') => {
    addToast(message, type);
  }, [addToast]);

  // Determine current stage
  const canShowMapping = state.sourceWorkbook && state.targetWorkbook;
  const canShowConflicts = state.mapping && state.conflicts.length > 0;
  const canShowPreview = state.mapping && state.finalRows.length > 0;
  const canShowExport = state.mapping && state.finalRows.length > 0;

  // Stage labels (inlined per section header)

  const headerVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0 : 0.4,
        ease: easeOutExpo,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0 : 0.4,
        ease: easeOutExpo,
        delay: reducedMotion ? 0 : 0.1,
      },
    },
  };

  return (
    <div className="bg-background text-text-primary min-h-screen font-sans text-sm">
      <AnimatePresence initial={false}>
        <motion.div
          className="fixed top-0 left-0 right-0 h-16 border-b border-border bg-surface-1/95 backdrop-blur z-40 flex items-center justify-between px-6"
          variants={headerVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          <motion.div
            className="flex items-center gap-3"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            <svg
              className="w-6 h-6 text-accent"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="12" height="20" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="16" y1="10" x2="16" y2="14" />
              <line x1="16" y1="18" x2="16" y2="22" />
            </svg>
            <span className="text-xl font-bold tracking-tight text-text-primary">
              {t('appTitle')}
            </span>
          </motion.div>

          <motion.div
            className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-surface-2 text-sm font-medium text-text-secondary focus:ring-2 focus:ring-accent"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            <span className="text-text-muted">{t('languageToggle')}:</span>
            <button
              onClick={() => setLang('id')}
              className={`px-2 py-1 rounded-sm text-xs font-medium transition-colors ${
                lang === 'id'
                  ? 'bg-accent text-text-primary'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-3'
              }`}
              aria-label="Bahasa Indonesia"
            >
              ID
            </button>
            <span className="text-text-muted border-l border-border ml-1 pl-1">/</span>
            <button
              onClick={() => setLang('en')}
              className={`px-2 py-1 rounded-sm text-xs font-medium transition-colors ${
                lang === 'en'
                  ? 'bg-accent text-text-primary'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-3'
              }`}
              aria-label="English"
            >
              EN
            </button>
          </motion.div>
        </motion.div>

        <main className="pt-20 px-6 pb-12 max-w-7xl mx-auto space-y-8">
          {/* Stage 1: File Upload */}
          <section aria-labelledby="stage-1-heading">
            <h2 id="stage-1-heading" className="text-lg font-semibold text-text-primary mb-4">
              1. {t('stageUpload')}
            </h2>
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    duration: reducedMotion ? 0 : 0.4,
                    ease: easeOutExpo,
                    staggerChildren: reducedMotion ? 0 : 0.08,
                  },
                },
              }}
              initial="hidden"
              animate="visible"
            >
              {/* Source dropzone */}
              <div>
                <Dropzone
                  side="source"
                  workbook={state.sourceWorkbook}
                  onFileLoad={handleSourceLoad}
                  onWarning={(msg) => addToast(msg, 'warning')}
                  onError={(msg) => addToast(msg, 'error')}
                />
                {state.sourceWorkbook && (
                  <div className="mt-2">
                    <SheetSelector
                      label="source"
                      workbook={state.sourceWorkbook}
                      sheetIndex={state.sourceSheetIndex}
                      onSheetChange={handleSourceSheetChange}
                    />
                  </div>
                )}
              </div>

              {/* Target dropzone */}
              <div>
                <Dropzone
                  side="target"
                  workbook={state.targetWorkbook}
                  onFileLoad={handleTargetLoad}
                  onWarning={(msg) => addToast(msg, 'warning')}
                  onError={(msg) => addToast(msg, 'error')}
                />
                {state.targetWorkbook && (
                  <div className="mt-2">
                    <SheetSelector
                      label="target"
                      workbook={state.targetWorkbook}
                      sheetIndex={state.targetSheetIndex}
                      onSheetChange={handleTargetSheetChange}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          </section>

          {/* Stage 2: Column Mapping */}
          {canShowMapping && (
            <section aria-labelledby="stage-2-heading">
              <h2 id="stage-2-heading" className="text-lg font-semibold text-text-primary mb-4">
                2. {t('stageMap')}
              </h2>
              <MappingBar
                sourceWorkbook={state.sourceWorkbook}
                targetWorkbook={state.targetWorkbook}
                sourceSheetIndex={state.sourceSheetIndex}
                targetSheetIndex={state.targetSheetIndex}
                mapping={state.mapping}
                sortMode={state.sortMode}
                onMappingChange={handleMappingChange}
                onSortModeChange={handleSortModeChange}
              />
            </section>
          )}

          {/* Stage 3: Conflict Review */}
          {canShowConflicts && (
            <section aria-labelledby="stage-3-heading">
              <h2 id="stage-3-heading" className="text-lg font-semibold text-text-primary mb-4">
                3. {t('stageConflicts')}
              </h2>
              <ConflictPanel
                conflicts={state.conflicts}
                onChoiceChange={handleConflictChoice}
                onBulkChoice={handleBulkConflictChoice}
              />
            </section>
          )}

          {/* Stage 4: Preview */}
          {canShowPreview && (
            <section aria-labelledby="stage-4-heading">
              <h2 id="stage-4-heading" className="text-lg font-semibold text-text-primary mb-4">
                4. {t('stagePreview')}
              </h2>

              {/* Summary and filter */}
              <div className="flex items-center justify-between mb-4">
                <SummaryCounters
                  filledCount={state.filledCount}
                  emptyCount={state.emptyCount}
                />

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.showEmptyOnly}
                    onChange={handleToggleEmptyOnly}
                    className="h-4 w-4 text-accent focus:ring-accent border-border-subtle rounded"
                  />
                  <span className="text-sm text-text-secondary">{t('showEmptyOnly')}</span>
                </label>
              </div>

              <PreviewTable
                rows={state.finalRows}
                showEmptyOnly={state.showEmptyOnly}
              />
            </section>
          )}

          {/* Stage 5: Export */}
          {canShowExport && (
            <section aria-labelledby="stage-5-heading">
              <h2 id="stage-5-heading" className="text-lg font-semibold text-text-primary mb-4">
                5. {t('stageExport')}
              </h2>
              <ExportBar
                targetWorkbook={state.targetWorkbook}
                finalRows={state.finalRows}
                fillCol={state.mapping?.targetFillCol ?? ''}
                targetSheetIndex={state.targetSheetIndex}
                fileName={state.targetWorkbook?.fileName ?? 'reconciled.xlsx'}
                isExporting={state.isExporting}
                onExportingChange={handleExportingChange}
                onToast={handleToast}
              />
            </section>
          )}
        </main>

        {/* Toast notifications */}
        <Toast toasts={toasts} onDismiss={dismissToast} />
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
