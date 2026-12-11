# Monthly Reconciler

A stateless, client-side SPA for reconciling a Source workbook into a Target workbook by normalized identifier key.

## Features

- **Client-side only**: No data leaves your browser
- **Multi-format support**: .xlsx, .xls, .csv files
- **Smart matching**: Case-insensitive key matching with conflict detection
- **Visual preview**: See exactly what will change before exporting
- **Conflict resolution**: Review and decide which values to keep
- **Flexible export**: Download as .xlsx/.csv or copy final column to clipboard

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm 9+

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### Build

```bash
npm run build
```

### Test

```bash
npm test
npm run test:watch  # Watch mode
```

## Usage

### 1. Upload Files

- **Source File**: The file containing new values to merge
- **Target/Master File**: The file to be updated

Supported formats: `.xlsx`, `.xls`, `.csv`

### 2. Map Columns

Select which columns to use for matching and filling:

- **Source Identifier Key**: Column in source file to match against
- **Target Identifier Key**: Column in target file to match against
- **Source Value Column**: Column containing new values
- **Target Column to Fill**: Column to update in target file

### 3. Review Conflicts

If target rows already have values that differ from source values, you'll see a conflict review panel. Choose to:
- **Keep**: Preserve the existing target value
- **Overwrite**: Replace with the source value

Use bulk actions to apply the same choice to all conflicts.

### 4. Preview Results

See a side-by-side comparison:
- Original target values
- Source values
- Final output after merge

Filter to show only empty rows, or view all. Use the sort toggle to order by key or keep original order.

### 5. Export

- **Download .xlsx**: Get the updated Excel file
- **Download .csv**: Get a CSV version
- **Copy Final Column**: Copy just the final values to clipboard

## Edge Cases Handled

| Case | Handling |
|------|----------|
| Empty file | Rejected with error message |
| Header-only file | Loaded with 0 rows |
| Duplicate headers | Renamed with (2), (3) suffixes |
| Duplicate source keys | Last value wins |
| Keys with different case | Matched case-insensitively |
| Leading zeros ("007" vs 7) | Treated as distinct |
| Whitespace-only cells | Normalized to empty |
| CSV BOM | Stripped automatically |
| Large files (10k+ rows) | Virtualized table for performance |
| Clipboard API failure | Fallback to execCommand |

## Architecture

```
src/
├── pipeline/           # Core reconciliation logic (pure functions)
│   ├── types.ts       # Data models
│   ├── normalize.ts   # Key/value normalization
│   ├── parseFile.ts   # File parsing
│   ├── buildMatchIndex.ts
│   ├── matchRows.ts
│   ├── detectConflicts.ts
│   ├── applyDecisions.ts
│   ├── sortRows.ts
│   └── buildExportWorkbook.ts
├── state/
│   └── appReducer.ts  # State machine
├── components/        # UI components
│   ├── Dropzone.tsx
│   ├── SheetSelector.tsx
│   ├── MappingBar.tsx
│   ├── ConflictPanel.tsx
│   ├── PreviewTable.tsx
│   ├── SummaryCounters.tsx
│   ├── ExportBar.tsx
│   └── Toast.tsx
└── lib/
    ├── clipboard.ts
    └── download.ts
```

## Testing

The pipeline functions are unit-tested. Run tests with:

```bash
npm test
```

Test fixtures are available in `public/fixtures/`:
- `source-sample.csv`: Sample source with various cases
- `target-sample.csv`: Sample target with conflicts and unmatched rows

## Tech Stack

- **Vite** - Build tool
- **React 19** - UI framework
- **TypeScript** (strict mode) - Type safety
- **Tailwind CSS** - Styling
- **SheetJS (xlsx)** - Spreadsheet parsing
- **@tanstack/react-virtual** - Table virtualization
- **Vitest** - Testing

## License

MIT
