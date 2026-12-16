import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  Category,
  DeliveryArea,
  ImportBatchSummary,
  Offer,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  StoreSettings,
} from '@shared/schemas';
import {
  SAMPLE_CATEGORIES,
  SAMPLE_DELIVERY_AREAS,
  SAMPLE_IMPORT_HISTORY,
  SAMPLE_OFFERS,
  SAMPLE_ORDERS,
  SAMPLE_PRODUCTS,
  SAMPLE_STORE_SETTINGS,
} from '../data/sampleData';
import type { NormalizedImportCandidate } from '../utils/excelParser';
import { slugify } from '../utils/money';

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CheckoutSubmissionInput {
  idempotencyKey: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryLandmark?: string;
  deliveryAreaId: string;
  orderNotes?: string;
  paymentMethod: PaymentMethod;
  upiTransactionNote?: string;
  upiScreenshotPreviewUrl?: string | null;
  upiScreenshotFileName?: string | null;
}

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  offers: Offer[];
  deliveryAreas: DeliveryArea[];
  storeSettings: StoreSettings;
  orders: Order[];
  importHistory: ImportBatchSummary[];
  lastImportedAt: string | null;
  isInventoryStale: boolean;
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  cartCount: number;
  cartSubtotalPaise: number;
  cartSavingsPaise: number;
  addToCart: (productId: string, qty?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getProductById: (id: string) => Product | undefined;
  calculateCheckoutSummary: (deliveryAreaId: string) => {
    validItems: Array<{ product: Product; quantity: number; lineTotalPaise: number }>;
    subtotalPaise: number;
    mrpSavingsPaise: number;
    deliveryChargePaise: number;
    totalPaise: number;
    area: DeliveryArea | undefined;
    meetsMinimum: boolean;
    minimumShortfallPaise: number;
  };
  submitOrder: (input: CheckoutSubmissionInput) => Order;
  /* Admin Preview actions */
  isAdminSignedIn: boolean;
  setIsAdminSignedIn: (signedIn: boolean) => void;
  commitImportBatch: (args: {
    fileName: string;
    sheetName: string;
    sourceType: 'CANONICAL' | 'LOGIC_ERP_STOCK_LEDGER';
    incoming: NormalizedImportCandidate[];
  }) => ImportBatchSummary;
  saveLocalProduct: (productInput: Partial<Product> & { name: string; categoryId: string; mrp: number; sellingPrice: number }) => Product;
  toggleProductActive: (productId: string) => void;
  updateOrderStatus: (orderId: string, orderStatus: OrderStatus) => void;
  verifyUpiPayment: (orderId: string, paymentStatus: Extract<PaymentStatus, 'VERIFIED' | 'REJECTED'>) => void;
  updateStoreSettings: (patch: Partial<StoreSettings>) => void;
  saveDeliveryArea: (area: DeliveryArea) => void;
  saveOffer: (offer: Offer) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'sb_cart_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [categories] = useState<Category[]>(SAMPLE_CATEGORIES);
  const [offers, setOffers] = useState<Offer[]>(SAMPLE_OFFERS);
  const [deliveryAreas, setDeliveryAreas] = useState<DeliveryArea[]>(SAMPLE_DELIVERY_AREAS);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(SAMPLE_STORE_SETTINGS);
  const [orders, setOrders] = useState<Order[]>(SAMPLE_ORDERS);
  const [importHistory, setImportHistory] = useState<ImportBatchSummary[]>(SAMPLE_IMPORT_HISTORY);
  const [lastImportedAt, setLastImportedAt] = useState<string | null>(
    SAMPLE_IMPORT_HISTORY[0]?.importedAt ?? null,
  );
  const [isAdminSignedIn, setIsAdminSignedIn] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const isInventoryStale = useMemo(() => {
    if (!lastImportedAt) return true;
    const ageMs = Date.now() - new Date(lastImportedAt).getTime();
    return ageMs > storeSettings.freshnessThresholdHours * 3600 * 1000;
  }, [lastImportedAt, storeSettings.freshnessThresholdHours]);

  const getProductById = (id: string) => products.find((p) => p.id === id);

  const addToCart = (productId: string, qty = 1) => {
    const product = getProductById(productId);
    if (!product || !product.active || product.availability === 'OUT_OF_STOCK') return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(99, item.quantity + qty) }
            : item,
        );
      }
      return [...prev, { productId, quantity: Math.max(1, qty) }];
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: Math.min(99, quantity) } : item,
      ),
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => setCart([]);

  const { cartCount, cartSubtotalPaise, cartSavingsPaise } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    let savings = 0;
    for (const item of cart) {
      const p = products.find((prod) => prod.id === item.productId);
      if (!p || !p.active) continue;
      count += item.quantity;
      subtotal += p.sellingPrice * item.quantity;
      if (p.mrp > p.sellingPrice) {
        savings += (p.mrp - p.sellingPrice) * item.quantity;
      }
    }
    return { cartCount: count, cartSubtotalPaise: subtotal, cartSavingsPaise: savings };
  }, [cart, products]);

  const calculateCheckoutSummary = (deliveryAreaId: string) => {
    const area = deliveryAreas.find((a) => a.id === deliveryAreaId && a.active);
    const validItems: Array<{ product: Product; quantity: number; lineTotalPaise: number }> = [];
    let subtotalPaise = 0;
    let mrpSavingsPaise = 0;

    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product || !product.active || product.availability === 'OUT_OF_STOCK') continue;
      const lineTotalPaise = product.sellingPrice * item.quantity;
      validItems.push({ product, quantity: item.quantity, lineTotalPaise });
      subtotalPaise += lineTotalPaise;
      if (product.mrp > product.sellingPrice) {
        mrpSavingsPaise += (product.mrp - product.sellingPrice) * item.quantity;
      }
    }

    let deliveryChargePaise = area ? area.deliveryChargePaise : 0;
    if (
      area &&
      area.freeDeliveryAbovePaise !== null &&
      subtotalPaise >= area.freeDeliveryAbovePaise
    ) {
      deliveryChargePaise = 0;
    }

    const minimumRequired = area ? area.minimumOrderPaise : 0;
    const meetsMinimum = subtotalPaise >= minimumRequired;
    const minimumShortfallPaise = Math.max(0, minimumRequired - subtotalPaise);

    return {
      validItems,
      subtotalPaise,
      mrpSavingsPaise,
      deliveryChargePaise,
      totalPaise: subtotalPaise + deliveryChargePaise,
      area,
      meetsMinimum,
      minimumShortfallPaise,
    };
  };

  const submitOrder = (input: CheckoutSubmissionInput): Order => {
    const existingByIdem = orders.find((o) => o.idempotencyKey === input.idempotencyKey);
    if (existingByIdem) {
      return existingByIdem;
    }

    const summary = calculateCheckoutSummary(input.deliveryAreaId);
    if (summary.validItems.length === 0) {
      throw new Error('Your cart has no active in-stock items.');
    }
    if (!summary.area) {
      throw new Error('Please choose a valid delivery area.');
    }
    if (!summary.meetsMinimum) {
      throw new Error('Order subtotal is below the minimum required for this delivery area.');
    }

    const now = new Date().toISOString();
    const orderNumber = 1002 + orders.length;
    const orderRef = `SB-${now.slice(0, 10).replace(/-/g, '')}-${orderNumber}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderRef,
      idempotencyKey: input.idempotencyKey,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      deliveryAddress: input.deliveryAddress.trim(),
      deliveryLandmark: input.deliveryLandmark?.trim(),
      deliveryAreaId: summary.area.id,
      deliveryAreaName: summary.area.name,
      orderNotes: input.orderNotes?.trim(),
      items: summary.validItems.map(({ product, quantity, lineTotalPaise }) => ({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        unit: product.unit,
        quantity,
        mrpPaise: product.mrp,
        sellingPricePaise: product.sellingPrice,
        lineTotalPaise,
        source: product.source,
      })),
      subtotalPaise: summary.subtotalPaise,
      mrpSavingsPaise: summary.mrpSavingsPaise,
      deliveryChargePaise: summary.deliveryChargePaise,
      discountPaise: 0,
      totalPaise: summary.totalPaise,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === 'COD' ? 'PAY_ON_DELIVERY' : 'VERIFICATION_PENDING',
      orderStatus: 'AWAITING_STORE_CONFIRMATION',
      upiTransactionNote: input.upiTransactionNote?.trim(),
      upiScreenshotPreviewUrl: input.upiScreenshotPreviewUrl ?? null,
      upiScreenshotFileName: input.upiScreenshotFileName ?? null,
      createdAt: now,
      updatedAt: now,
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const commitImportBatch = (args: {
    fileName: string;
    sheetName: string;
    sourceType: 'CANONICAL' | 'LOGIC_ERP_STOCK_LEDGER';
    incoming: NormalizedImportCandidate[];
  }): ImportBatchSummary => {
    const now = new Date().toISOString();
    const batchId = `BATCH-${Date.now()}`;
    let newCount = 0;
    let updatedCount = 0;
    let unchangedCount = 0;

    const incomingMap = new Map<string, NormalizedImportCandidate>();
    for (const item of args.incoming) {
      incomingMap.set(item.sku.toUpperCase(), item);
    }

    setProducts((prev) => {
      const next: Product[] = [];
      const seenIncoming = new Set<string>();

      for (const existing of prev) {
        // Safety rule: never overwrite or delete LOCAL products during ERP import
        if (existing.source === 'LOCAL') {
          next.push(existing);
          continue;
        }

        const key = existing.sku?.toUpperCase() ?? '';
        const match = key ? incomingMap.get(key) : undefined;
        if (!match) {
          // Safety rule: never auto-delete absent ERP products; flag for admin review
          next.push({
            ...existing,
            absentInLatestImport: true,
          });
          continue;
        }

        seenIncoming.add(key);
        const isChanged =
          existing.name !== match.name ||
          existing.mrp !== match.mrpPaise ||
          existing.sellingPrice !== match.sellingPricePaise ||
          existing.stockQuantity !== match.stockQuantity ||
          (existing.unit ?? '') !== match.unit;

        if (isChanged) updatedCount++;
        else unchangedCount++;

        next.push({
          ...existing,
          companyName: match.companyName ?? existing.companyName,
          name: match.name,
          categoryId: match.categoryId,
          unit: match.unit,
          mrp: match.mrpPaise,
          sellingPrice: match.sellingPricePaise,
          stockQuantity: match.stockQuantity,
          availability: match.availability,
          barcode: match.barcode ?? existing.barcode,
          description: match.description || existing.description,
          active: match.active,
          absentInLatestImport: false,
          lastImportedAt: now,
          importBatchId: batchId,
          updatedAt: now,
        });
      }

      for (const candidate of args.incoming) {
        const key = candidate.sku.toUpperCase();
        if (seenIncoming.has(key)) continue;
        newCount++;
        next.push({
          id: `erp-${slugify(candidate.sku)}`,
          sku: candidate.sku,
          barcode: candidate.barcode,
          companyName: candidate.companyName,
          name: candidate.name,
          slug: slugify(`${candidate.name}-${candidate.unit}`),
          categoryId: candidate.categoryId,
          description: candidate.description,
          unit: candidate.unit,
          mrp: candidate.mrpPaise,
          sellingPrice: candidate.sellingPricePaise,
          stockQuantity: candidate.stockQuantity,
          availability: candidate.availability,
          source: 'ERP_EXCEL',
          imageUrl: candidate.imageUrl,
          isImagePlaceholder: !candidate.imageUrl,
          active: candidate.active,
          absentInLatestImport: false,
          lastImportedAt: now,
          importBatchId: batchId,
          createdAt: now,
          updatedAt: now,
        });
      }

      return next;
    });

    const absentCount = products.filter(
      (p) => p.source === 'ERP_EXCEL' && p.sku && !incomingMap.has(p.sku.toUpperCase()),
    ).length;

    const summary: ImportBatchSummary = {
      batchId,
      fileName: args.fileName,
      sheetName: args.sheetName,
      sourceType: args.sourceType,
      importedAt: now,
      totalRowsParsed: args.incoming.length,
      newCount,
      updatedCount,
      unchangedCount,
      invalidCount: 0,
      absentCount,
      status: 'COMMITTED',
    };

    setLastImportedAt(now);
    setImportHistory((prev) => [summary, ...prev]);
    return summary;
  };

  const saveLocalProduct = (
    productInput: Partial<Product> & {
      name: string;
      categoryId: string;
      mrp: number;
      sellingPrice: number;
    },
  ): Product => {
    const now = new Date().toISOString();
    if (productInput.id) {
      let updated: Product | null = null;
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productInput.id) return p;
          updated = {
            ...p,
            ...productInput,
            source: 'LOCAL',
            updatedAt: now,
          };
          return updated;
        }),
      );
      if (updated) return updated;
    }

    const created: Product = {
      id: `local-${slugify(productInput.name)}-${Date.now()}`,
      sku: null,
      companyName: productInput.companyName ?? 'Samarth Bhandar Local',
      name: productInput.name,
      slug: slugify(productInput.name),
      categoryId: productInput.categoryId,
      description: productInput.description ?? '',
      unit: productInput.unit ?? 'pack',
      mrp: productInput.mrp,
      sellingPrice: productInput.sellingPrice,
      stockQuantity: productInput.stockQuantity ?? null,
      availability: productInput.availability ?? 'IN_STOCK',
      source: 'LOCAL',
      isFeaturedLocal: productInput.isFeaturedLocal ?? true,
      isHandmadeConfirmed: productInput.isHandmadeConfirmed ?? false,
      imageUrl: productInput.imageUrl ?? null,
      isImagePlaceholder: !productInput.imageUrl,
      active: productInput.active ?? true,
      createdAt: now,
      updatedAt: now,
    };

    setProducts((prev) => [created, ...prev]);
    return created;
  };

  const toggleProductActive = (productId: string) => {
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, active: !p.active, updatedAt: now } : p)),
    );
  };

  const updateOrderStatus = (orderId: string, orderStatus: OrderStatus) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, orderStatus, updatedAt: now } : o)),
    );
  };

  const verifyUpiPayment = (
    orderId: string,
    paymentStatus: Extract<PaymentStatus, 'VERIFIED' | 'REJECTED'>,
  ) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, paymentStatus, updatedAt: now } : o)),
    );
  };

  const updateStoreSettings = (patch: Partial<StoreSettings>) => {
    setStoreSettings((prev) => ({ ...prev, ...patch }));
  };

  const saveDeliveryArea = (area: DeliveryArea) => {
    setDeliveryAreas((prev) => {
      const exists = prev.some((a) => a.id === area.id);
      if (exists) return prev.map((a) => (a.id === area.id ? area : a));
      return [...prev, area];
    });
  };

  const saveOffer = (offer: Offer) => {
    setOffers((prev) => {
      const exists = prev.some((o) => o.id === offer.id);
      if (exists) return prev.map((o) => (o.id === offer.id ? offer : o));
      return [...prev, offer];
    });
  };

  const resetDemoData = () => {
    setProducts(SAMPLE_PRODUCTS);
    setOffers(SAMPLE_OFFERS);
    setDeliveryAreas(SAMPLE_DELIVERY_AREAS);
    setStoreSettings(SAMPLE_STORE_SETTINGS);
    setOrders(SAMPLE_ORDERS);
    setImportHistory(SAMPLE_IMPORT_HISTORY);
    setLastImportedAt(SAMPLE_IMPORT_HISTORY[0]?.importedAt ?? null);
    clearCart();
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        offers,
        deliveryAreas,
        storeSettings,
        orders,
        importHistory,
        lastImportedAt,
        isInventoryStale,
        cart,
        isCartOpen,
        setIsCartOpen,
        cartCount,
        cartSubtotalPaise,
        cartSavingsPaise,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        getProductById,
        calculateCheckoutSummary,
        submitOrder,
        isAdminSignedIn,
        setIsAdminSignedIn,
        commitImportBatch,
        saveLocalProduct,
        toggleProductActive,
        updateOrderStatus,
        verifyUpiPayment,
        updateStoreSettings,
        saveDeliveryArea,
        saveOffer,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
