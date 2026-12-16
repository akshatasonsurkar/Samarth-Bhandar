import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import {
  buildImportDiffPreview,
  inspectSheet,
  parseCanonicalSpreadsheet,
  parseLogicErpStockLedger,
} from './excelParser';
import { SAMPLE_PRODUCTS } from '../data/sampleData';

describe('excelParser', () => {
  it('validates canonical CSV rows, catches missing/duplicate SKUs and bad prices', () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ['sku', 'name', 'category', 'mrp', 'sellingPrice', 'stockQuantity', 'unit'],
      ['SKU-001', 'Good Atta', 'groceries-staples', 320, 300, 10, '5 KG'],
      ['SKU-001', 'Duplicate Atta', 'groceries-staples', 320, 300, 5, '5 KG'],
      ['', 'No SKU Item', 'snacks-biscuits', 20, 18, 4, '50 GM'],
      ['SKU-002', 'Overpriced Item', 'snacks-biscuits', 50, 60, 4, '50 GM'],
      ['SKU-003', 'Negative MRP', 'snacks-biscuits', -10, 5, 4, '50 GM'],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Products');

    const preview = inspectSheet(wb);
    expect(preview.detectedFormat).toBe('CANONICAL');

    const { candidates, invalidRows } = parseCanonicalSpreadsheet(
      wb,
      'Products',
      preview.suggestedMapping,
    );

    expect(candidates).toHaveLength(1);
    expect(candidates[0].sku).toBe('SKU-001');
    expect(candidates[0].mrpPaise).toBe(32000);
    expect(candidates[0].sellingPricePaise).toBe(30000);
    expect(invalidRows).toHaveLength(4);
  });

  it('parses Logic ERP Stock Ledger exports and groups by Item + Pack using Item+Pack Totals', () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      [''],
      ['STOCK LEDGER From 01/09/2026 to 16/12/2026'],
      ['SNO.', 'COMPANY NAME', 'ITEM NAME', 'PACK/SIZE', 'BATCH', 'GODOWN NAME', 'RATE', 'TXN TYPE', 'BILL NO.', 'TXN DATE', 'OPENING STOCK', 'PURCHASE QTY', 'PUR.RETURN QTY', 'RECEIPTS QTY', 'SALE QTY', 'SALE RETURN QTY', 'ISSUES QTY', 'CLOSING STOCK'],
      [1, 'PARLE', '20-20 NICE BISCUIT', '68.75 GM', '', '', '', 'OP', '', '', 22, '', '', '', '', '', '', 22],
      [2, 'PARLE', '20-20 NICE BISCUIT', '68.75 GM', 'B1', 'SAMARTH BHANDAR', 10.0, 'SL', 'R-1', '26/09/2026', '', '', '', '', 1, '', '', 21],
      ['', '', 'Item+Pack Totals', '', '', '', '', '', '', '', 22.0, '', '', '', 1, '', '', 21.0],
      [3, 'POTE', 'AAGRI KOLI MASALA', '100 GM', 'B2', 'SAMARTH BHANDAR', 120.0, 'SL', 'R-2', '27/09/2026', '', '', '', '', 1, '', '', 10],
      ['', '', 'Item+Pack Totals', '', '', '', '', '', '', '', 11.0, '', '', '', 1, '', '', 10.0],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Report');

    const info = inspectSheet(wb);
    expect(info.detectedFormat).toBe('LOGIC_ERP_STOCK_LEDGER');

    const { candidates, invalidRows } = parseLogicErpStockLedger(wb, 'Report');
    expect(invalidRows).toHaveLength(0);
    expect(candidates).toHaveLength(2);
    expect(candidates[0].name).toBe('20-20 NICE BISCUIT');
    expect(candidates[0].sellingPricePaise).toBe(1000);
    expect(candidates[0].stockQuantity).toBe(21);
    expect(candidates[1].name).toBe('AAGRI KOLI MASALA');
    expect(candidates[1].sellingPricePaise).toBe(12000);
    expect(candidates[1].stockQuantity).toBe(10);
  });

  it('never deletes local products and flags absent ERP products for review', () => {
    const diff = buildImportDiffPreview(
      SAMPLE_PRODUCTS,
      [
        {
          rowNumber: 4,
          sku: 'ERP-PARLE-20-20-NICE-BISCUIT-68-75-GM',
          companyName: 'PARLE',
          name: 'Parle 20-20 Nice Biscuit',
          categoryName: 'snacks-biscuits',
          categoryId: 'snacks-biscuits',
          mrpPaise: 1000,
          sellingPricePaise: 1000,
          stockQuantity: 23,
          availability: 'IN_STOCK',
          barcode: null,
          description: '',
          unit: '68.75 GM',
          active: true,
          imageUrl: null,
        },
      ],
      [],
      'LOGIC_ERP_STOCK_LEDGER',
    );

    expect(diff.unchangedItems).toHaveLength(1);
    expect(diff.absentProducts.every((p) => p.source === 'ERP_EXCEL')).toBe(true);
    expect(diff.absentProducts.some((p) => p.source === 'LOCAL')).toBe(false);
  });
});
