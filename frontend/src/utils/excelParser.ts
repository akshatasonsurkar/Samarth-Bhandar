import * as XLSX from 'xlsx';
import type { AvailabilityStatus, Product } from '@shared/schemas';
import { rupeesToPaise, slugify } from './money';

export type CanonicalField =
  | 'sku'
  | 'name'
  | 'category'
  | 'mrp'
  | 'sellingPrice'
  | 'stockQuantity'
  | 'barcode'
  | 'description'
  | 'unit'
  | 'active'
  | 'imageUrl';

export type ColumnMapping = Partial<Record<CanonicalField, string>>;

export interface ParsedSheetPreview {
  sheetNames: string[];
  selectedSheet: string;
  detectedFormat: 'CANONICAL' | 'LOGIC_ERP_STOCK_LEDGER';
  headers: string[];
  suggestedMapping: ColumnMapping;
  rawRowCount: number;
}

export interface NormalizedImportCandidate {
  rowNumber: number;
  sku: string;
  companyName: string | null;
  name: string;
  categoryName: string;
  categoryId: string;
  mrpPaise: number;
  sellingPricePaise: number;
  stockQuantity: number | null;
  availability: AvailabilityStatus;
  barcode: string | null;
  description: string;
  unit: string;
  active: boolean;
  imageUrl: string | null;
}

export interface InvalidImportRow {
  rowNumber: number;
  rawLabel: string;
  reason: string;
}

export interface ImportDiffPreview {
  detectedFormat: 'CANONICAL' | 'LOGIC_ERP_STOCK_LEDGER';
  newItems: NormalizedImportCandidate[];
  updatedItems: Array<{ existing: Product; incoming: NormalizedImportCandidate; changes: string[] }>;
  unchangedItems: NormalizedImportCandidate[];
  invalidRows: InvalidImportRow[];
  absentProducts: Product[];
}

const CATEGORY_KEYWORDS: Array<{ categoryId: string; keywords: string[] }> = [
  {
    categoryId: 'devotional-pooja',
    keywords: ['agarbatti', 'incense', 'kapoor', 'camphor', 'diya', 'pooja', 'dhoop', 'bhimseni'],
  },
  {
    categoryId: 'snacks-biscuits',
    keywords: ['biscuit', 'chocolate', 'wafers', 'nachos', 'sev', 'samosa', 'pop', 'candy', 'makhana'],
  },
  {
    categoryId: 'beverages',
    keywords: ['water', 'juice', 'tea', 'panna', 'amras', '7 up', 'aquafina', 'soda'],
  },
  {
    categoryId: 'household-care',
    keywords: ['ariel', 'detergent', 'dishwash', 'foil', 'freshner', 'air freshner', 'sanicube', 'gel'],
  },
  {
    categoryId: 'personal-care',
    keywords: ['soap', 'body clnr', 'aloevera', 'shampoo', 'cream', 'toothpaste'],
  },
  {
    categoryId: 'groceries-staples',
    keywords: ['atta', 'masala', 'daal', 'dal', 'peeth', 'ajwain', 'akhrot', 'kishmish', 'anjeer', 'salt', 'aalashi', 'alshi', 'ghee', 'papad', 'yeast', 'chutney'],
  },
];

export function inferCategoryId(nameOrCategory: string): string {
  const lower = nameOrCategory.toLowerCase();
  const directIds = [
    'groceries-staples',
    'snacks-biscuits',
    'beverages',
    'household-care',
    'personal-care',
    'devotional-pooja',
    'homemade-local',
  ];
  for (const id of directIds) {
    if (lower === id || lower.includes(id.split('-')[0])) {
      return id;
    }
  }
  for (const entry of CATEGORY_KEYWORDS) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.categoryId;
    }
  }
  return 'groceries-staples';
}

export function deriveAvailability(stockQty: number | null): AvailabilityStatus {
  if (stockQty === null || Number.isNaN(stockQty)) return 'UNKNOWN';
  if (stockQty <= 0) return 'OUT_OF_STOCK';
  if (stockQty <= 5) return 'LIMITED';
  return 'IN_STOCK';
}

export function readWorkbookFromArrayBuffer(buffer: ArrayBuffer): XLSX.WorkBook {
  return XLSX.read(buffer, { type: 'array' });
}

function findHeaderRowIndex(rows: unknown[][]): number {
  for (let i = 0; i < Math.min(rows.length, 15); i++) {
    const row = rows[i] ?? [];
    const joined = row.map((cell) => String(cell ?? '').trim().toUpperCase()).join('|');
    if (joined.includes('ITEM NAME') && joined.includes('CLOSING STOCK')) {
      return i;
    }
    if (
      (joined.includes('SKU') || joined.includes('ITEM')) &&
      (joined.includes('MRP') || joined.includes('RATE') || joined.includes('PRICE'))
    ) {
      return i;
    }
  }
  return 0;
}

export function inspectSheet(workbook: XLSX.WorkBook, sheetName?: string): ParsedSheetPreview {
  const selectedSheet = sheetName && workbook.SheetNames.includes(sheetName)
    ? sheetName
    : workbook.SheetNames[0];
  const worksheet = workbook.Sheets[selectedSheet];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(worksheet, { header: 1, defval: '' });
  const headerIdx = findHeaderRowIndex(matrix);
  const rawHeaders = (matrix[headerIdx] ?? []).map((cell) => String(cell ?? '').trim());
  const headers = rawHeaders.filter((h) => h.length > 0);
  const upperSet = new Set(headers.map((h) => h.toUpperCase()));

  const isLogicErpLedger =
    upperSet.has('ITEM NAME') &&
    upperSet.has('PACK/SIZE') &&
    upperSet.has('TXN TYPE') &&
    upperSet.has('CLOSING STOCK');

  const suggestedMapping: ColumnMapping = {};
  if (!isLogicErpLedger) {
    const matchHeader = (candidates: string[]) =>
      headers.find((h) => candidates.includes(h.toLowerCase().replace(/[^a-z0-9]/g, '')));

    suggestedMapping.sku = matchHeader(['sku', 'itemcode', 'code', 'productcode']);
    suggestedMapping.name = matchHeader(['name', 'itemname', 'productname', 'title']);
    suggestedMapping.category = matchHeader(['category', 'categoryid', 'department', 'group']);
    suggestedMapping.mrp = matchHeader(['mrp', 'maxretailprice', 'listprice']);
    suggestedMapping.sellingPrice = matchHeader(['sellingprice', 'saleprice', 'rate', 'price']);
    suggestedMapping.stockQuantity = matchHeader(['stockquantity', 'stock', 'closingstock', 'qty', 'quantity']);
    suggestedMapping.barcode = matchHeader(['barcode', 'ean', 'upc']);
    suggestedMapping.description = matchHeader(['description', 'desc', 'notes']);
    suggestedMapping.unit = matchHeader(['unit', 'packsize', 'pack', 'uom']);
    suggestedMapping.active = matchHeader(['active', 'enabled', 'status']);
    suggestedMapping.imageUrl = matchHeader(['imageurl', 'image']);
  }

  return {
    sheetNames: workbook.SheetNames,
    selectedSheet,
    detectedFormat: isLogicErpLedger ? 'LOGIC_ERP_STOCK_LEDGER' : 'CANONICAL',
    headers,
    suggestedMapping,
    rawRowCount: Math.max(0, matrix.length - headerIdx - 1),
  };
}

/**
 * Extracts normalized products from a Logic ERP Stock Ledger export
 * (groups transaction rows by COMPANY NAME + ITEM NAME + PACK/SIZE,
 * picks the closing stock from Item+Pack Totals or last transaction row,
 * and uses the latest retail sale rate (SL) or non-zero rate).
 */
export function parseLogicErpStockLedger(
  workbook: XLSX.WorkBook,
  sheetName: string,
): { candidates: NormalizedImportCandidate[]; invalidRows: InvalidImportRow[] } {
  const worksheet = workbook.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(worksheet, { header: 1, defval: '' });
  const headerIdx = findHeaderRowIndex(matrix);
  const headers = (matrix[headerIdx] ?? []).map((c) => String(c ?? '').trim().toUpperCase());

  const idxOf = (col: string) => headers.indexOf(col);
  const cCompany = idxOf('COMPANY NAME');
  const cItem = idxOf('ITEM NAME');
  const cPack = idxOf('PACK/SIZE');
  const cRate = idxOf('RATE');
  const cTxnType = idxOf('TXN TYPE');
  const cClosing = idxOf('CLOSING STOCK');

  interface LedgerAccumulator {
    firstRow: number;
    companyName: string;
    itemName: string;
    packSize: string;
    latestSaleRate: number | null;
    latestAnyRate: number | null;
    closingStock: number | null;
  }

  const grouped = new Map<string, LedgerAccumulator>();
  const invalidRows: InvalidImportRow[] = [];
  let activeKey: string | null = null;

  for (let r = headerIdx + 1; r < matrix.length; r++) {
    const row = matrix[r] ?? [];
    const itemVal = String(row[cItem] ?? '').trim();
    if (!itemVal) continue;

    if (itemVal.toLowerCase() === 'item+pack totals') {
      if (activeKey && grouped.has(activeKey)) {
        const closingRaw = row[cClosing];
        const parsedClosing = Number(closingRaw);
        if (closingRaw !== '' && !Number.isNaN(parsedClosing)) {
          grouped.get(activeKey)!.closingStock = parsedClosing;
        }
      }
      activeKey = null;
      continue;
    }

    const companyVal = String(row[cCompany] ?? '').trim();
    const packVal = String(row[cPack] ?? '').trim();
    const key = `${companyVal}__${itemVal}__${packVal}`;
    activeKey = key;

    if (!grouped.has(key)) {
      grouped.set(key, {
        firstRow: r + 1,
        companyName: companyVal,
        itemName: itemVal,
        packSize: packVal,
        latestSaleRate: null,
        latestAnyRate: null,
        closingStock: null,
      });
    }

    const acc = grouped.get(key)!;
    const txnType = String(row[cTxnType] ?? '').trim().toUpperCase();
    const rateNum = Number(row[cRate]);
    if (row[cRate] !== '' && !Number.isNaN(rateNum) && rateNum > 0) {
      acc.latestAnyRate = rateNum;
      if (txnType === 'SL') {
        acc.latestSaleRate = rateNum;
      }
    }

    const closingRaw = row[cClosing];
    const closingNum = Number(closingRaw);
    if (closingRaw !== '' && !Number.isNaN(closingNum)) {
      acc.closingStock = closingNum;
    } else if (closingRaw === '' && acc.closingStock === null) {
      acc.closingStock = 0;
    }
  }

  const candidates: NormalizedImportCandidate[] = [];
  for (const acc of grouped.values()) {
    const chosenRate = acc.latestSaleRate ?? acc.latestAnyRate;
    if (chosenRate === null || chosenRate <= 0) {
      invalidRows.push({
        rowNumber: acc.firstRow,
        rawLabel: `${acc.itemName} (${acc.packSize || 'unit'})`,
        reason: 'No positive retail sale rate (SL) or item rate found in ledger rows.',
      });
      continue;
    }
    if (acc.closingStock !== null && acc.closingStock < 0) {
      invalidRows.push({
        rowNumber: acc.firstRow,
        rawLabel: `${acc.itemName} (${acc.packSize})`,
        reason: `Negative closing stock (${acc.closingStock}) flagged for ledger review.`,
      });
      continue;
    }

    const sku = `ERP-${slugify(`${acc.companyName || 'gen'}-${acc.itemName}-${acc.packSize}`).toUpperCase()}`;
    const pricePaise = rupeesToPaise(chosenRate);
    const categoryId = inferCategoryId(acc.itemName);

    candidates.push({
      rowNumber: acc.firstRow,
      sku,
      companyName: acc.companyName || null,
      name: acc.itemName,
      categoryName: categoryId,
      categoryId,
      mrpPaise: pricePaise,
      sellingPricePaise: pricePaise,
      stockQuantity: acc.closingStock,
      availability: deriveAvailability(acc.closingStock),
      barcode: null,
      description: acc.companyName ? `${acc.companyName} — ${acc.packSize}` : acc.packSize,
      unit: acc.packSize || 'unit',
      active: true,
      imageUrl: null,
    });
  }

  return { candidates, invalidRows };
}

export function parseCanonicalSpreadsheet(
  workbook: XLSX.WorkBook,
  sheetName: string,
  mapping: ColumnMapping,
): { candidates: NormalizedImportCandidate[]; invalidRows: InvalidImportRow[] } {
  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });

  const candidates: NormalizedImportCandidate[] = [];
  const invalidRows: InvalidImportRow[] = [];
  const seenSkus = new Set<string>();

  rows.forEach((row, index) => {
    const rowNumber = index + 2;
    const get = (field: CanonicalField): string => {
      const col = mapping[field];
      return col ? String(row[col] ?? '').trim() : '';
    };

    const sku = get('sku');
    const name = get('name');
    const mrpRaw = get('mrp');
    const spRaw = get('sellingPrice');
    const stockRaw = get('stockQuantity');

    if (!sku) {
      invalidRows.push({
        rowNumber,
        rawLabel: name || `Row ${rowNumber}`,
        reason: 'Missing required SKU. ERP products cannot be matched by name alone.',
      });
      return;
    }

    const skuUpper = sku.toUpperCase();
    if (seenSkus.has(skuUpper)) {
      invalidRows.push({
        rowNumber,
        rawLabel: `${sku} — ${name}`,
        reason: `Duplicate SKU "${sku}" detected within the uploaded file.`,
      });
      return;
    }
    seenSkus.add(skuUpper);

    if (!name) {
      invalidRows.push({
        rowNumber,
        rawLabel: sku,
        reason: 'Missing required product name.',
      });
      return;
    }

    const mrpNum = Number(mrpRaw);
    const spNum = spRaw === '' ? mrpNum : Number(spRaw);

    if (mrpRaw === '' || Number.isNaN(mrpNum) || mrpNum < 0) {
      invalidRows.push({
        rowNumber,
        rawLabel: `${sku} — ${name}`,
        reason: `Invalid or negative MRP ("${mrpRaw}").`,
      });
      return;
    }

    if (Number.isNaN(spNum) || spNum < 0) {
      invalidRows.push({
        rowNumber,
        rawLabel: `${sku} — ${name}`,
        reason: `Invalid or negative Selling Price ("${spRaw}").`,
      });
      return;
    }

    if (spNum > mrpNum) {
      invalidRows.push({
        rowNumber,
        rawLabel: `${sku} — ${name}`,
        reason: `Selling Price (${spNum}) cannot exceed MRP (${mrpNum}).`,
      });
      return;
    }

    let stockQuantity: number | null = null;
    if (stockRaw !== '') {
      const stockNum = Number(stockRaw);
      if (Number.isNaN(stockNum) || stockNum < 0) {
        invalidRows.push({
          rowNumber,
          rawLabel: `${sku} — ${name}`,
          reason: `Invalid or negative stock quantity ("${stockRaw}").`,
        });
        return;
      }
      stockQuantity = stockNum;
    }

    const activeRaw = get('active').toLowerCase();
    const active = activeRaw === '' ? true : !['false', '0', 'no', 'inactive'].includes(activeRaw);
    const categoryRaw = get('category');
    const categoryId = inferCategoryId(categoryRaw || name);

    candidates.push({
      rowNumber,
      sku,
      companyName: null,
      name,
      categoryName: categoryRaw || categoryId,
      categoryId,
      mrpPaise: rupeesToPaise(mrpNum),
      sellingPricePaise: rupeesToPaise(spNum),
      stockQuantity,
      availability: deriveAvailability(stockQuantity),
      barcode: get('barcode') || null,
      description: get('description'),
      unit: get('unit') || 'unit',
      active,
      imageUrl: get('imageUrl') || null,
    });
  });

  return { candidates, invalidRows };
}

export function buildImportDiffPreview(
  existingProducts: Product[],
  candidates: NormalizedImportCandidate[],
  invalidRows: InvalidImportRow[],
  detectedFormat: 'CANONICAL' | 'LOGIC_ERP_STOCK_LEDGER',
): ImportDiffPreview {
  const erpProducts = existingProducts.filter((p) => p.source === 'ERP_EXCEL');
  const bySku = new Map<string, Product>();
  for (const p of erpProducts) {
    if (p.sku) {
      bySku.set(p.sku.toUpperCase(), p);
    }
  }

  const newItems: NormalizedImportCandidate[] = [];
  const updatedItems: Array<{ existing: Product; incoming: NormalizedImportCandidate; changes: string[] }> = [];
  const unchangedItems: NormalizedImportCandidate[] = [];
  const matchedSkus = new Set<string>();

  for (const incoming of candidates) {
    const key = incoming.sku.toUpperCase();
    matchedSkus.add(key);
    const existing = bySku.get(key);

    if (!existing) {
      newItems.push(incoming);
      continue;
    }

    const changes: string[] = [];
    if (existing.name !== incoming.name) changes.push(`Name: "${existing.name}" → "${incoming.name}"`);
    if (existing.mrp !== incoming.mrpPaise) changes.push(`MRP: ₹${existing.mrp / 100} → ₹${incoming.mrpPaise / 100}`);
    if (existing.sellingPrice !== incoming.sellingPricePaise) {
      changes.push(`Price: ₹${existing.sellingPrice / 100} → ₹${incoming.sellingPricePaise / 100}`);
    }
    if (existing.stockQuantity !== incoming.stockQuantity) {
      changes.push(`Stock: ${existing.stockQuantity ?? 'Unknown'} → ${incoming.stockQuantity ?? 'Unknown'}`);
    }
    if ((existing.unit ?? '') !== incoming.unit) {
      changes.push(`Unit: "${existing.unit ?? ''}" → "${incoming.unit}"`);
    }

    if (changes.length > 0) {
      updatedItems.push({ existing, incoming, changes });
    } else {
      unchangedItems.push(incoming);
    }
  }

  const absentProducts = erpProducts.filter(
    (p) => p.sku && !matchedSkus.has(p.sku.toUpperCase()),
  );

  return {
    detectedFormat,
    newItems,
    updatedItems,
    unchangedItems,
    invalidRows,
    absentProducts,
  };
}
