// lib/i18n.ts - Internationalization with Indonesian + English support

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export type Language = 'id' | 'en';

export const translations = {
  id: {
    appTitle: 'Monthly Reconciler',
    languageToggle: 'Bahasa',
    sourceFileLabel: 'File Sumber',
    targetFileLabel: 'File Target / Master',
    dropzoneHint: 'Seret & lepas atau klik untuk unggah (.xlsx, .xls, .csv)',
    fileLoaded: '{{fileName}} — {{rowCount}} baris',
    sheetLabel: 'Sheet',
    uploadAriaLabel: 'Unggah file {{side}}',
    sourceKeyLabel: 'Kunci Identifikasi Sumber',
    targetKeyLabel: 'Kunci Identifikasi Target',
    sourceValueLabel: 'Kolom Nilai Sumber',
    targetFillLabel: 'Kolom Target yang Diisi',
    sortLabel: 'Urutkan Target akhir berdasarkan',
    sortOriginal: 'Pertahankan Urutan Asli Target',
    sortKeyAsc: 'Kunci Identifikasi (A–Z / 0–9)',
    columnPickerLegend: 'Format: Huruf Kolom — Nama Header — mis. nilai contoh',
    conflictHeader: '{{n}} baris sudah memiliki nilai di kolom Target',
    conflictKeyHeader: 'Kunci Identifikasi',
    conflictExistingHeader: 'Nilai Target Saat Ini (Pertahankan)',
    conflictIncomingHeader: 'Nilai Sumber Baru (Timpa)',
    conflictActionHeader: 'Aksi',
    conflictKeep: 'Pertahankan',
    conflictOverwrite: 'Timpa',
    conflictKeepAll: 'Pertahankan Semua',
    conflictOverwriteAll: 'Timpa Semua',
    summaryFilled: 'Terisi: {{n}}',
    summaryEmpty: 'Kosong: {{n}}',
    showEmptyOnly: 'Tampilkan Hanya Baris Kosong',
    previewKeyHeader: 'Kunci Identifikasi',
    previewOriginalHeader: 'Nilai Target Asli',
    previewSourceHeader: 'Nilai Sumber',
    previewFinalHeader: 'Kolom Output Akhir',
    badgeFilled: 'Terisi',
    badgeEmpty: 'Kosong',
    badgeNoMatch: 'Tidak cocok',
    badgeSourceBlank: 'Sumber kosong',
    exportXlsx: 'Unduh File yang Diperbarui (.xlsx)',
    exportCsv: 'Unduh sebagai .csv',
    copyFinal: 'Salin Kolom Akhir',
    toastCopied: 'Tersalin!',
    toastCopyFailed: 'Gagal menyalin — silakan salin secara manual.',
    errorFileEmpty: 'File kosong.',
    errorUnsupportedType: 'Tipe file tidak didukung.',
    errorColumnNotFound: 'Kolom yang dipilih tidak ditemukan di sheet.',
    errorReadFile: 'Tidak dapat membaca file: {{message}}',
    warnNoHeader: 'Tidak ada baris header yang terdeteksi — baris pertama digunakan sebagai header.',
    warnDuplicateHeaders: 'Header duplikat ditemukan — sufiks ditambahkan.',
    warnDuplicateKeys: '{{n}} kunci sumber duplikat ditemukan — nilai terakhir digunakan.',
    warnLegacyXls: 'Format .xls lama — format tidak dapat dipertahankan.',
    errorExportFallback: 'Gagal mempertahankan format — mengekspor data saja.',
    emptySample: '(kosong)',
    stageUpload: 'Unggah File',
    stageMap: 'Petakan Kolom',
    stageConflicts: 'Tinjau Konflik',
    stagePreview: 'Pratinjau Hasil',
    stageExport: 'Ekspor',
    loading: 'Memuat...',
    mappingConfigured: 'Pemetaan dikonfigurasi',
    noRowsToDisplay: 'Tidak ada baris untuk ditampilkan',
    noEmptyRows: 'Tidak ada baris kosong untuk ditampilkan',
    fileDownloaded: 'File berhasil diunduh!',
    csvDownloaded: 'CSV berhasil diunduh!',
    exportFailed: 'Gagal mengekspor file. Silakan coba lagi.',
    csvExportFailed: 'Gagal mengekspor CSV. Silakan coba lagi.',
    exporting: 'Mengekspor...',
    noSheetFound: 'Tidak ada sheet yang ditemukan di workbook target.',
    showFullValue: 'Lihat Nilai Lengkap',
    closeModal: 'Tutup',
    copyValue: 'Salin Nilai',
    valueCopied: 'Nilai tersalin!',
  },
  en: {
    appTitle: 'Monthly Reconciler',
    languageToggle: 'Language',
    sourceFileLabel: 'Source File',
    targetFileLabel: 'Target / Master File',
    dropzoneHint: 'Drag & drop or click to upload (.xlsx, .xls, .csv)',
    fileLoaded: '{{fileName}} — {{rowCount}} rows',
    sheetLabel: 'Sheet',
    uploadAriaLabel: 'Upload {{side}} file',
    sourceKeyLabel: 'Source Identifier Key',
    targetKeyLabel: 'Target Identifier Key',
    sourceValueLabel: 'Source Value Column',
    targetFillLabel: 'Target Column to Fill',
    sortLabel: 'Sort final Target by',
    sortOriginal: 'Keep Original Target Order',
    sortKeyAsc: 'Identifier Key (A–Z / 0–9)',
    columnPickerLegend: 'Format: Column Letter — Header Name — e.g. sample value',
    conflictHeader: '{{n}} rows already have values in the Target column',
    conflictKeyHeader: 'Identifier Key',
    conflictExistingHeader: 'Existing Target Value (Keep)',
    conflictIncomingHeader: 'New Source Value (Overwrite)',
    conflictActionHeader: 'Action',
    conflictKeep: 'Keep',
    conflictOverwrite: 'Overwrite',
    conflictKeepAll: 'Keep All Existing',
    conflictOverwriteAll: 'Overwrite All',
    summaryFilled: 'Filled: {{n}}',
    summaryEmpty: 'Empty: {{n}}',
    showEmptyOnly: 'Show Empty Only',
    previewKeyHeader: 'Identifier Key',
    previewOriginalHeader: 'Original Target Value',
    previewSourceHeader: 'Source Value',
    previewFinalHeader: 'Final Output Column',
    badgeFilled: 'Filled',
    badgeEmpty: 'Empty',
    badgeNoMatch: 'No match',
    badgeSourceBlank: 'Source blank',
    exportXlsx: 'Download Updated File (.xlsx)',
    exportCsv: 'Download as .csv',
    copyFinal: 'Copy Final Column',
    toastCopied: 'Copied!',
    toastCopyFailed: 'Copy failed — please copy manually.',
    errorFileEmpty: 'File is empty.',
    errorUnsupportedType: 'Unsupported file type.',
    errorColumnNotFound: 'Selected column not found in sheet.',
    errorReadFile: 'Could not read file: {{message}}',
    warnNoHeader: 'No header row detected — first row was used as headers.',
    warnDuplicateHeaders: 'Duplicate headers found — suffixes added.',
    warnDuplicateKeys: '{{n}} duplicate source keys found — last value used.',
    warnLegacyXls: 'Legacy .xls format — formatting cannot be preserved.',
    errorExportFallback: 'Failed to preserve formatting — exporting data only.',
    emptySample: '(empty)',
    stageUpload: 'Upload Files',
    stageMap: 'Map Columns',
    stageConflicts: 'Review Conflicts',
    stagePreview: 'Preview Results',
    stageExport: 'Export',
    loading: 'Loading...',
    mappingConfigured: 'Mapping configured',
    noRowsToDisplay: 'No rows to display',
    noEmptyRows: 'No empty rows to display',
    fileDownloaded: 'File downloaded successfully!',
    csvDownloaded: 'CSV downloaded successfully!',
    exportFailed: 'Failed to export file. Please try again.',
    csvExportFailed: 'Failed to export CSV. Please try again.',
    exporting: 'Exporting...',
    noSheetFound: 'No sheet found in target workbook.',
    showFullValue: 'Show Full Value',
    closeModal: 'Close',
    copyValue: 'Copy Value',
    valueCopied: 'Value copied!',
  },
} as const;

export type TranslationKey = keyof typeof translations.id;

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'id';
    const stored = localStorage.getItem('lang');
    return (stored === 'id' || stored === 'en') ? stored : 'id';
  });

  useEffect(() => {
    localStorage.setItem('lang', lang);
  }, [lang]);

  const t = (key: TranslationKey, params?: Record<string, string | number>): string => {
    const template = translations[lang][key];
    if (!template) return key;
    if (!params) return template;
    
    // Use string replacement - need to cast because split/join changes the literal type
    let result: string = template;
    for (const [k, v] of Object.entries(params)) {
      result = result.split(`{{${k}}}`).join(String(v));
    }
    return result;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang: setLangState, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useTranslation must be used within LanguageProvider');
  return ctx;
}
