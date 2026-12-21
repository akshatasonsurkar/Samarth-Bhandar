import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Leaf,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateSavings, formatRupees } from '../utils/money';
import { getAvailabilityMeta, ProductCard } from '../components/catalogue/ProductCard';
import {
  BotanicalSprig,
  ClothBagIllustration,
  GrainSackIllustration,
  SteelDabbaIllustration,
} from '../components/illustrations/StoreIllustrations';
import './ProductDetailPage.css';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, categories, storeSettings, addToCart, cart, setIsCartOpen } = useStore();
  const [selectedQty, setSelectedQty] = useState(1);
  const [activeThumb, setActiveThumb] = useState(0);

  const product = useMemo(
    () => products.find((p) => p.id === id),
    [products, id],
  );

  const category = product
    ? categories.find((c) => c.id === product.categoryId)
    : undefined;

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.active && p.id !== product.id)
      .sort((a, b) =>
        a.categoryId === product.categoryId && b.categoryId !== product.categoryId
          ? -1
          : b.categoryId === product.categoryId && a.categoryId !== product.categoryId
            ? 1
            : 0,
      )
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <section className="section-block">
        <div className="container" style={{ maxWidth: 640, textAlign: 'center' }}>
          <div className="paper-panel" style={{ padding: '2.5rem' }}>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>
              Product not found
            </h1>
            <p style={{ color: 'var(--on-surface-variant)', marginBottom: '1.25rem' }}>
              This item may have been removed or the link may be outdated.
            </p>
            <Link to="/shop" className="btn btn-primary">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Shop
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const { savingsPaise, discountPercent, hasGenuineSaving } = calculateSavings(
    product.mrp,
    product.sellingPrice,
  );
  const stockMeta = getAvailabilityMeta(product.availability, product.stockQuantity);
  const StockIcon = stockMeta.Icon;
  const inCartQty = cart.find((c) => c.productId === product.id)?.quantity ?? 0;

  const renderArtwork = (size: number) => {
    if (product.source === 'LOCAL') return <SteelDabbaIllustration size={size} />;
    if (product.categoryId === 'groceries-staples') return <GrainSackIllustration size={size} />;
    if (product.categoryId === 'household-care' || product.categoryId === 'personal-care') {
      return <ClothBagIllustration size={size} />;
    }
    return <BotanicalSprig size={size} />;
  };

  const whatsappHref = `https://wa.me/${storeSettings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hello Samarth Bhandar, I have a question about ${product.name} (${product.unit || 'pack'}).`,
  )}`;

  return (
    <section className="section-block" style={{ paddingTop: '0.5rem' }}>
      <div className="container">
        <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link to={`/shop?category=${product.categoryId}`}>
            {category?.name ?? 'Catalogue'}
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className="pdp-stage">
          {/* Left 6 cols: Gallery */}
          <div className="pdp-gallery">
            <div className="pdp-main-image">
              {hasGenuineSaving && (
                <span
                  className="badge badge-leaf tabular-nums"
                  style={{ position: 'absolute', top: '1rem', left: '1rem' }}
                >
                  Save {discountPercent}%
                </span>
              )}

              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} />
              ) : (
                <div style={{ textAlign: 'center' }}>
                  {renderArtwork(140)}
                  <p style={{ fontSize: 12, color: 'var(--outline)', marginTop: '0.75rem' }}>
                    Store product photo placeholder
                  </p>
                </div>
              )}
            </div>

            <div className="pdp-thumbs">
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`pdp-thumb ${activeThumb === idx ? 'pdp-thumb--active' : ''}`}
                  onClick={() => setActiveThumb(idx)}
                  aria-label={`Preview angle ${idx + 1}`}
                >
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt=""
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <>
                      {renderArtwork(36)}
                      <span>View {idx + 1}</span>
                    </>
                  )}
                </button>
              ))}

              <div className="pdp-thumb pdp-thumb--mint">
                <ShieldCheck size={24} aria-hidden="true" />
                <span>Store Checked</span>
              </div>
            </div>
          </div>

          {/* Right 6 cols: Product Info */}
          <div className="pdp-info">
            <div className="pdp-badges">
              {product.source === 'LOCAL' ? (
                <span className="badge badge-leaf">
                  <Leaf size={12} aria-hidden="true" />
                  {product.isHandmadeConfirmed ? 'Homemade / Local' : 'Local Store Pack'}
                </span>
              ) : (
                <span className="badge badge-wheat">Branded ERP Stock</span>
              )}

              <span
                className={`badge ${
                  stockMeta.tone === 'in'
                    ? 'badge-leaf'
                    : stockMeta.tone === 'limited'
                      ? 'badge-pumpkin'
                      : stockMeta.tone === 'out'
                        ? 'badge-blush'
                        : 'badge-neutral'
                }`}
              >
                <StockIcon size={12} aria-hidden="true" />
                {stockMeta.label}
              </span>
            </div>

            <h1 className="pdp-title">{product.name}</h1>

            <p className="pdp-meta">
              {[product.companyName, product.unit].filter(Boolean).join(' · ') ||
                'Samarth Bhandar'}
            </p>

            <div className="pdp-price-block">
              <span className="pdp-price tabular-nums">
                {formatRupees(product.sellingPrice)}
              </span>
              {hasGenuineSaving && (
                <>
                  <span className="pdp-mrp tabular-nums">
                    MRP {formatRupees(product.mrp)}
                  </span>
                  <span className="badge badge-leaf tabular-nums">
                    You save {formatRupees(savingsPaise)} ({discountPercent}% off)
                  </span>
                </>
              )}
            </div>

            <p className="pdp-description">
              {product.description ||
                'Everyday grocery essential stocked by Samarth Bhandar. Please verify live pack weight and batch expiry at the counter or during delivery confirmation.'}
            </p>

            <div className="pdp-actions">
              <div className="qty-stepper" aria-label="Select quantity">
                <button
                  type="button"
                  onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span className="tabular-nums" style={{ minWidth: 34, textAlign: 'center' }}>
                  {selectedQty}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedQty((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: '1 1 200px' }}
                disabled={product.availability === 'OUT_OF_STOCK'}
                onClick={() => {
                  addToCart(product.id, selectedQty);
                  setIsCartOpen(true);
                }}
              >
                <ShoppingBag size={17} aria-hidden="true" />
                {product.availability === 'OUT_OF_STOCK'
                  ? 'Out of Stock'
                  : inCartQty > 0
                    ? `Add ${selectedQty} More (${inCartQty} in cart)`
                    : 'Add to Cart'}
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary"
              >
                <MessageCircle size={17} aria-hidden="true" />
                Ask Store
              </a>
            </div>

            <div className="pdp-details-card">
              <div className="pdp-detail-row">
                <span className="pdp-detail-label">SKU / Code</span>
                <span className="pdp-detail-value mono-text">
                  {product.sku || product.id.toUpperCase()}
                </span>
              </div>
              <div className="pdp-detail-row">
                <span className="pdp-detail-label">Category</span>
                <span className="pdp-detail-value">{category?.name ?? 'Groceries'}</span>
              </div>
              <div className="pdp-detail-row">
                <span className="pdp-detail-label">Source</span>
                <span className="pdp-detail-value">
                  {product.source === 'LOCAL' ? 'Local / Homemade Pack' : 'Branded ERP Snapshot'}
                </span>
              </div>
              <div className="pdp-detail-row">
                <span className="pdp-detail-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Truck size={14} aria-hidden="true" /> Delivery &amp; Pickup
                </span>
                <span className="pdp-detail-value">{storeSettings.deliveryTimings}</span>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="pdp-related">
            <div className="section-head">
              <h2>You Might Also Like</h2>
              <Link to="/shop" className="btn btn-ghost btn-sm">
                View all products
              </Link>
            </div>
            <div className="product-grid">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
