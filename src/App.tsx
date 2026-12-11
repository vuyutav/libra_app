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

function AppContent() {
  const { t, lang, setLang } = useTranslation();
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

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

  // Stage labels
  const stageLabels = {
    1: t('stageUpload'),
    2: t('stageMap'),
    3: t('stageConflicts'),
    4: t('stagePreview'),
    5: t('stageExport'),
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Monthly Reconciler</h1>
            
            <div className="flex items-center gap-6">
              {/* Language Toggle */}
              <div className="flex gap-2 items-center">
                <span className="text-sm text-gray-600">{t('languageToggle')}:</span>
                <button
                  onClick={() => setLang('id')}
                  className={`px-2 py-1 rounded ${lang === 'id' ? 'font-bold bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
                  aria-label="Bahasa Indonesia"
                >
                  ID
                </button>
                <span className="text-gray-400">/</span>
                <button
                  onClick={() => setLang('en')}
                  className={`px-2 py-1 rounded ${lang === 'en' ? 'font-bold bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
                  aria-label="English"
                >
                  EN
                </button>
              </div>
              
              {/* Stage indicator */}
              <div className="flex items-center gap-2 text-sm">
                {([1, 2, 3, 4, 5] as const).map(stage => (
                  <div
                    key={stage}
                    className={`
                      w-8 h-8 rounded-full flex items-center justify-center font-medium
                      ${state.currentStage === stage 
                        ? 'bg-blue-600 text-white' 
                        : state.currentStage > stage 
                          ? 'bg-green-500 text-white' 
                          : 'bg-gray-200 text-gray-500'}
                    `}
                    aria-label={stageLabels[stage]}
                    title={stageLabels[stage]}
                  >
                    {state.currentStage > stage ? (
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      stage
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Stage 1: File Upload */}
        <section aria-labelledby="stage-1-heading">
          <h2 id="stage-1-heading" className="text-lg font-semibold text-gray-900 mb-4">
            1. {t('stageUpload')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          </div>
        </section>

        {/* Stage 2: Column Mapping */}
        {canShowMapping && (
          <section aria-labelledby="stage-2-heading">
            <h2 id="stage-2-heading" className="text-lg font-semibold text-gray-900 mb-4">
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
            <h2 id="stage-3-heading" className="text-lg font-semibold text-gray-900 mb-4">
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
            <h2 id="stage-4-heading" className="text-lg font-semibold text-gray-900 mb-4">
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
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">{t('showEmptyOnly')}</span>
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
            <h2 id="stage-5-heading" className="text-lg font-semibold text-gray-900 mb-4">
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
