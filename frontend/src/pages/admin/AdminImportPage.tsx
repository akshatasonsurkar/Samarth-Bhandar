import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Upload } from 'lucide-react';
import type * as XLSX from 'xlsx';
import type { ImportBatchSummary } from '@shared/schemas';
import { useStore } from '../../context/StoreContext';
import {
  buildImportDiffPreview,
  type CanonicalField,
  type ColumnMapping,
  type ImportDiffPreview,
  inspectSheet,
  parseCanonicalSpreadsheet,
  parseLogicErpStockLedger,
  type ParsedSheetPreview,
  readWorkbookFromArrayBuffer,
} from '../../utils/excelParser';
import { formatRupees } from '../../utils/money';

const CANONICAL_FIELDS: Array<{ field: CanonicalField; label: string; required?: boolean }> = [
  { field: 'sku', label: 'SKU (Match Key)', required: true },
  { field: 'name', label: 'Product Name', required: true },
  { field: 'mrp', label: 'MRP (₹)', required: true },
  { field: 'sellingPrice', label: 'Selling Price (₹)', required: true },
  { field: 'stockQuantity', label: 'Stock Quantity' },
  { field: 'category', label: 'Category' },
  { field: 'unit', label: 'Unit / Pack Size' },
  { field: 'barcode', label: 'Barcode' },
  { field: 'description', label: 'Description' },
  { field: 'active', label: 'Active Flag' },
  { field: 'imageUrl', label: 'Image URL' },
];

export const AdminImportPage: React.FC = () => {
  const { products, commitImportBatch } = useStore();

  const [fileName, setFileName] = useState<string>('');
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetPreview, setSheetPreview] = useState<ParsedSheetPreview | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [diffPreview, setDiffPreview] = useState<ImportDiffPreview | null>(null);
  const [commitResult, setCommitResult] = useState<ImportBatchSummary | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runPreviewForSheet = (wb: XLSX.WorkBook, sheetName: string, overrideMapping?: ColumnMapping) => {
    const info = inspectSheet(wb, sheetName);
    const activeMap = overrideMapping ?? info.suggestedMapping;
    setSheetPreview(info);
    setMapping(activeMap);

    if (info.detectedFormat === 'LOGIC_ERP_STOCK_LEDGER') {
      const { candidates, invalidRows } = parseLogicErpStockLedger(wb, sheetName);
      setDiffPreview(buildImportDiffPreview(products, candidates, invalidRows, 'LOGIC_ERP_STOCK_LEDGER'));
    } else {
      const { candidates, invalidRows } = parseCanonicalSpreadsheet(wb, sheetName, activeMap);
      setDiffPreview(buildImportDiffPreview(products, candidates, invalidRows, 'CANONICAL'));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setCommitResult(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['xlsx', 'xls', 'csv'].includes(ext)) {
      setErrorMsg('Please select a valid .xlsx, .xls, or .csv file.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('Spreadsheet exceeds 15 MB preview limit.');
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const wb = readWorkbookFromArrayBuffer(buffer);
      if (wb.SheetNames.length === 0) {
        setErrorMsg('No worksheets found inside this spreadsheet.');
        return;
      }
      setFileName(file.name);
      setWorkbook(wb);
      runPreviewForSheet(wb, wb.SheetNames[0]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to parse spreadsheet.');
    }
  };

  const handleDownloadSampleCsv = () => {
    const csv = [
      'sku,name,category,mrp,sellingPrice,stockQuantity,unit,description,active',
      'ERP-PARLE-20-20-NICE-BISCUIT-68-75-GM,Parle 20-20 Nice Biscuit,snacks-biscuits,10,9,25,68.75 GM,Updated price sample,true',
      'ERP-SAMPLE-TATA-SALT-1KG,Tata Salt Vacuum Evaporated (Sample),groceries-staples,30,28,40,1 KG,Sample new row from ERP CSV,true',
      'ERP-BAD-ROW,Negative Price Check,groceries-staples,-10,5,3,100 GM,Should flag invalid,true',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'samarth-bhandar-sample-import.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCommit = () => {
    if (!diffPreview || !sheetPreview) return;
    const validCandidates = [
      ...diffPreview.newItems,
      ...diffPreview.updatedItems.map((u) => u.incoming),
      ...diffPreview.unchangedItems,
    ];
    if (validCandidates.length === 0) {
      setErrorMsg('No valid rows available to commit.');
      return;
    }
    const summary = commitImportBatch({
      fileName,
      sheetName: sheetPreview.selectedSheet,
      sourceType: diffPreview.detectedFormat,
      incoming: validCandidates,
    });
    setCommitResult(summary);
    setDiffPreview(null);
  };

  return (
    <div style={{ display: 'grid', gap: '1.35rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>
            Excel / CSV Inventory Import
          </h1>
          <p style={{ margin: 0, color: 'var(--cocoa-muted)', maxWidth: '64ch' }}>
            Supports both <strong>Logic ERP Stock Ledger</strong> exports (auto-grouping{' '}
            <code>Item+Pack Totals</code> &amp; latest sale rates) and standard canonical{' '}
            <code>.xlsx</code> / <code>.csv</code> spreadsheets. Local products are never overwritten.
          </p>
        </div>

        <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownloadSampleCsv}>
          <Download size={15} aria-hidden="true" />
          Download Sample CSV
        </button>
      </div>

      <div className="paper-panel" style={{ padding: '1.35rem', display: 'grid', gap: '1rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.9rem' }}>
          <label htmlFor="erp-file-input" className="btn btn-primary">
            <Upload size={17} aria-hidden="true" />
            {fileName ? `Replace File (${fileName})` : 'Select Logic ERP Excel or CSV'}
          </label>
          <input
            id="erp-file-input"
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileUpload}
            className="sr-only"
          />
          <span style={{ fontSize: '0.86rem', color: 'var(--cocoa-muted)' }}>
            Parsed locally in browser preview via SheetJS. Backend will enforce server-side lock &amp; validation.
          </span>
        </div>

        {errorMsg && (
          <div
            role="alert"
            style={{
              padding: '0.8rem 1rem',
              borderRadius: 'var(--radius-sm)',
              background: '#FCE7E4',
              border: '1.5px solid #9C2F22',
              color: '#7B1E14',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <AlertCircle size={18} />
            <span>{errorMsg}</span>
          </div>
        )}

        {commitResult && (
          <div
            role="status"
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--muted-leaf-soft)',
              border: '1.5px solid var(--forest-olive)',
              display: 'grid',
              gap: '0.35rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
              <CheckCircle2 size={18} color="var(--forest-olive-deep)" />
              Import Batch {commitResult.batchId} Committed to Store Preview
            </div>
            <div style={{ fontSize: '0.88rem' }} className="tabular-nums">
              {commitResult.newCount} new · {commitResult.updatedCount} updated ·{' '}
              {commitResult.unchangedCount} unchanged · {commitResult.absentCount} absent items
              flagged for review (not deleted).
            </div>
          </div>
        )}

        {workbook && sheetPreview && (
          <div
            className="paper-panel-dashed"
            style={{ padding: '1rem', background: 'var(--paper-cream)', display: 'grid', gap: '0.85rem' }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <FileSpreadsheet size={18} />
                <strong>Detected Format:</strong>
                <span className="badge badge-pumpkin">
                  {sheetPreview.detectedFormat === 'LOGIC_ERP_STOCK_LEDGER'
                    ? 'Logic ERP Stock Ledger'
                    : 'Canonical Tabular Sheet'}
                </span>
              </div>

              {sheetPreview.sheetNames.length > 1 && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem' }}>
                  <strong>Worksheet:</strong>
                  <select
                    className="field-select"
                    style={{ width: 'auto', minHeight: '36px' }}
                    value={sheetPreview.selectedSheet}
                    onChange={(e) => runPreviewForSheet(workbook, e.target.value)}
                  >
                    {sheetPreview.sheetNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            {sheetPreview.detectedFormat === 'CANONICAL' && (
              <div>
                <strong style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  Column Mapping (adjust if headings differ):
                </strong>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
                    gap: '0.6rem',
                  }}
                >
                  {CANONICAL_FIELDS.map(({ field, label, required }) => (
                    <div key={field} className="field-group" style={{ marginBottom: 0 }}>
                      <label className="field-label" style={{ fontSize: '0.78rem' }}>
                        {label} {required ? '*' : ''}
                      </label>
                      <select
                        className="field-select"
                        style={{ minHeight: '36px', fontSize: '0.84rem' }}
                        value={mapping[field] ?? ''}
                        onChange={(e) => {
                          const nextMap = { ...mapping, [field]: e.target.value || undefined };
                          runPreviewForSheet(workbook, sheetPreview.selectedSheet, nextMap);
                        }}
                      >
                        <option value="">-- Not mapped --</option>
                        {sheetPreview.headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {diffPreview && (
        <div className="paper-panel" style={{ padding: '1.35rem', display: 'grid', gap: '1.15rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.2rem' }}>
                Dry-Run Preview — Confirm Before Applying
              </h2>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--cocoa-muted)' }}>
                Review changes grouped by status. No catalogue records are modified until you click Commit.
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleCommit}>
              Commit {diffPreview.newItems.length + diffPreview.updatedItems.length + diffPreview.unchangedItems.length} Valid Items
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.75rem',
            }}
          >
            <div className="paper-panel-dashed" style={{ padding: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--cocoa-muted)' }}>New Products</div>
              <strong style={{ fontSize: '1.35rem', color: 'var(--forest-olive-deep)' }} className="tabular-nums">
                {diffPreview.newItems.length}
              </strong>
            </div>
            <div className="paper-panel-dashed" style={{ padding: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--cocoa-muted)' }}>Updated Products</div>
              <strong style={{ fontSize: '1.35rem', color: 'var(--cinnamon)' }} className="tabular-nums">
                {diffPreview.updatedItems.length}
              </strong>
            </div>
            <div className="paper-panel-dashed" style={{ padding: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--cocoa-muted)' }}>Unchanged</div>
              <strong style={{ fontSize: '1.35rem' }} className="tabular-nums">
                {diffPreview.unchangedItems.length}
              </strong>
            </div>
            <div className="paper-panel-dashed" style={{ padding: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--cocoa-muted)' }}>Invalid Rows</div>
              <strong style={{ fontSize: '1.35rem', color: '#9C2F22' }} className="tabular-nums">
                {diffPreview.invalidRows.length}
              </strong>
            </div>
            <div className="paper-panel-dashed" style={{ padding: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--cocoa-muted)' }}>Absent (Review Only)</div>
              <strong style={{ fontSize: '1.35rem' }} className="tabular-nums">
                {diffPreview.absentProducts.length}
              </strong>
            </div>
          </div>

          {diffPreview.invalidRows.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1rem', color: '#9C2F22', marginBottom: '0.4rem' }}>
                Invalid Rows (Skipped Safely)
              </h3>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.86rem', display: 'grid', gap: '0.25rem' }}>
                {diffPreview.invalidRows.slice(0, 12).map((row) => (
                  <li key={`${row.rowNumber}-${row.rawLabel}`}>
                    <strong>Row {row.rowNumber} ({row.rawLabel}):</strong> {row.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {diffPreview.updatedItems.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>Updated ERP Products</h3>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.86rem', display: 'grid', gap: '0.25rem' }}>
                {diffPreview.updatedItems.slice(0, 15).map(({ incoming, changes }) => (
                  <li key={incoming.sku}>
                    <strong>{incoming.name}</strong> ({incoming.sku}): {changes.join(' · ')}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {diffPreview.newItems.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>
                New Products Preview (showing up to 15 of {diffPreview.newItems.length})
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1.5px solid var(--cocoa-line-strong)' }}>
                      <th style={{ padding: '0.4rem' }}>SKU</th>
                      <th style={{ padding: '0.4rem' }}>Name</th>
                      <th style={{ padding: '0.4rem' }}>Unit</th>
                      <th style={{ padding: '0.4rem' }}>MRP / Price</th>
                      <th style={{ padding: '0.4rem' }}>Closing Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {diffPreview.newItems.slice(0, 15).map((item) => (
                      <tr key={item.sku} style={{ borderBottom: '1px dashed var(--cocoa-line)' }}>
                        <td style={{ padding: '0.4rem' }}>{item.sku}</td>
                        <td style={{ padding: '0.4rem' }}><strong>{item.name}</strong></td>
                        <td style={{ padding: '0.4rem' }}>{item.unit}</td>
                        <td style={{ padding: '0.4rem' }} className="tabular-nums">
                          {formatRupees(item.mrpPaise)} / {formatRupees(item.sellingPricePaise)}
                        </td>
                        <td style={{ padding: '0.4rem' }} className="tabular-nums">
                          {item.stockQuantity ?? 'Unknown'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {diffPreview.absentProducts.length > 0 && (
            <div style={{ fontSize: '0.85rem', color: 'var(--cocoa-muted)' }}>
              <strong>Absent from new file ({diffPreview.absentProducts.length}):</strong> These
              existing ERP products were not in the uploaded sheet. Per safety rules, they will be
              flagged <em>not present in latest import</em> rather than deleted.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
