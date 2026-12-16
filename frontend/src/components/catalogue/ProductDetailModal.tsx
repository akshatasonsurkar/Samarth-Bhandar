import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Product } from '@shared/schemas';
import { calculateSavings, formatRupees } from '../../utils/money';
import { useStore } from '../../context/StoreContext';
import { getAvailabilityMeta } from './ProductCard';
import { SteelDabbaIllustration, GrainSackIllustration } from '../illustrations/StoreIllustrations';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
  const { addToCart, cart, updateCartQuantity, categories } = useStore();

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const category = categories.find((c) => c.id === product.categoryId);
  const cartEntry = cart.find((c) => c.productId === product.id);
  const { savingsPaise, discountPercent, hasGenuineSaving } = calculateSavings(
    product.mrp,
    product.sellingPrice,
  );
  const stockMeta = getAvailabilityMeta(product.availability, product.stockQuantity);
  const StockIcon = stockMeta.Icon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        background: 'rgba(74, 49, 41, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        className="paper-panel"
        style={{
          width: '100%',
          maxWidth: '640px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '1.4rem',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="btn btn-ghost"
          style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', padding: '0.45rem' }}
        >
          <X size={20} />
        </button>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
            alignItems: 'start',
          }}
        >
          <div
            className="paper-panel-dashed"
            style={{
              aspectRatio: '4 / 3',
              background: 'var(--bg-placeholder)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
              textAlign: 'center',
            }}
          >
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
              />
            ) : (
              <>
                {product.source === 'LOCAL' ? (
                  <SteelDabbaIllustration size={76} />
                ) : (
                  <GrainSackIllustration size={76} />
                )}
                <span className="product-card__placeholder-label">
                  Replace with actual product photo
                </span>
              </>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <span className={`badge ${product.source === 'LOCAL' ? 'badge-leaf' : 'badge-wheat'}`}>
                {product.source === 'LOCAL' ? 'Local / Homemade' : 'ERP Store Stock'}
              </span>
              {category && <span className="badge badge-neutral">{category.name}</span>}
            </div>

            <h2 id="product-modal-title" style={{ margin: 0, fontSize: '1.35rem' }}>
              {product.name}
            </h2>

            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--cocoa-muted)' }}>
              {product.companyName ? `Brand / Maker: ${product.companyName} · ` : ''}
              Pack: {product.unit || 'Standard'}
              {product.sku ? ` · SKU: ${product.sku}` : ''}
            </p>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 700 }} className="tabular-nums">
                {formatRupees(product.sellingPrice)}
              </span>
              {hasGenuineSaving && (
                <>
                  <span style={{ textDecoration: 'line-through', color: 'var(--cocoa-muted)' }} className="tabular-nums">
                    MRP {formatRupees(product.mrp)}
                  </span>
                  <span className="badge badge-pumpkin tabular-nums">
                    Save {formatRupees(savingsPaise)} ({discountPercent}% OFF)
                  </span>
                </>
              )}
            </div>

            <div className={`product-card__stock product-card__stock--${stockMeta.tone}`}>
              <StockIcon size={16} aria-hidden="true" />
              <span>{stockMeta.label}</span>
            </div>

            {product.description && (
              <p style={{ fontSize: '0.92rem', margin: '0.25rem 0' }}>{product.description}</p>
            )}

            <p style={{ fontSize: '0.78rem', color: 'var(--cocoa-muted)', margin: 0 }}>
              Note: Inventory snapshot is updated via store Excel imports and confirmed at counter before packing.
            </p>

            <div style={{ marginTop: '0.5rem' }}>
              {cartEntry ? (
                <div className="qty-stepper">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(product.id, cartEntry.quantity - 1)}
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="tabular-nums">{cartEntry.quantity} in basket</span>
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(product.id, cartEntry.quantity + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={product.availability === 'OUT_OF_STOCK'}
                  onClick={() => addToCart(product.id, 1)}
                >
                  {product.availability === 'OUT_OF_STOCK' ? 'Out of Stock' : 'Add to Basket'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
