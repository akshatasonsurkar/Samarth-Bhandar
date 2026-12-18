import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Minus,
  Plus,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { AvailabilityStatus, Product } from '@shared/schemas';
import { calculateSavings, formatRupees } from '../../utils/money';
import { useStore } from '../../context/StoreContext';
import {
  BotanicalSprig,
  ClothBagIllustration,
  GrainSackIllustration,
  SteelDabbaIllustration,
} from '../illustrations/StoreIllustrations';
import './ProductCard.css';

export function getAvailabilityMeta(status: AvailabilityStatus, qty: number | null) {
  switch (status) {
    case 'IN_STOCK':
      return {
        label: qty !== null ? `In Stock (${qty} in snapshot)` : 'In Stock',
        tone: 'in' as const,
        Icon: CheckCircle2,
      };
    case 'LIMITED':
      return {
        label: qty !== null ? `Limited Stock (${qty} left)` : 'Limited Stock',
        tone: 'limited' as const,
        Icon: AlertCircle,
      };
    case 'OUT_OF_STOCK':
      return {
        label: 'Out of Stock',
        tone: 'out' as const,
        Icon: XCircle,
      };
    default:
      return {
        label: 'Check Availability at Store',
        tone: 'unknown' as const,
        Icon: HelpCircle,
      };
  }
}

interface ProductCardProps {
  product: Product;
  onInspect?: (product: Product) => void;
  featuredVariant?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onInspect,
  featuredVariant = false,
}) => {
  const { cart, addToCart, updateCartQuantity } = useStore();
  const cartEntry = cart.find((c) => c.productId === product.id);
  const { savingsPaise, discountPercent, hasGenuineSaving } = calculateSavings(
    product.mrp,
    product.sellingPrice,
  );
  const stockMeta = getAvailabilityMeta(product.availability, product.stockQuantity);
  const StockIcon = stockMeta.Icon;

  const renderPlaceholderArt = () => {
    if (product.source === 'LOCAL') return <SteelDabbaIllustration size={58} />;
    if (product.categoryId === 'groceries-staples') return <GrainSackIllustration size={58} />;
    if (product.categoryId === 'household-care' || product.categoryId === 'personal-care') {
      return <ClothBagIllustration size={58} />;
    }
    return <BotanicalSprig size={48} />;
  };

  return (
    <article
      className="product-card"
      style={
        featuredVariant
          ? { borderColor: 'var(--forest-olive)', background: '#FFFFFF' }
          : undefined
      }
    >
      <div
        className="product-card__media"
        onClick={() => onInspect?.(product)}
        role={onInspect ? 'button' : undefined}
        tabIndex={onInspect ? 0 : undefined}
        onKeyDown={(e) => {
          if (onInspect && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onInspect(product);
          }
        }}
        aria-label={onInspect ? `View details for ${product.name}` : undefined}
      >
        <div className="product-card__top-badges">
          {product.source === 'LOCAL' ? (
            <span className="badge badge-leaf">
              <Sparkles size={12} aria-hidden="true" />
              {product.isHandmadeConfirmed ? 'Handmade / Local' : 'Local Store Pack'}
            </span>
          ) : (
            <span className="badge badge-wheat">Branded Stock</span>
          )}

          {hasGenuineSaving && (
            <span className="badge badge-pumpkin tabular-nums">{discountPercent}% OFF</span>
          )}
        </div>

        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} />
        ) : (
          <>
            {renderPlaceholderArt()}
            <span className="product-card__placeholder-label">
              Product photo placeholder
            </span>
          </>
        )}
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span>{product.companyName || 'Samarth Bhandar'}</span>
          {product.unit && <span className="badge badge-neutral">{product.unit}</span>}
        </div>

        <h3
  className="product-card__title"
  onClick={() => onInspect?.(product)}
  role="button"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onInspect?.(product);
    }
  }}
>
  {product.name}
</h3>
        {featuredVariant && product.description && (
  <p className="product-card__description">
    {product.description}
  </p>
)}

        <div className="product-card__price-row">
          <span className="product-card__selling tabular-nums">
            {formatRupees(product.sellingPrice)}
          </span>
          {hasGenuineSaving && (
            <>
              <span className="product-card__mrp tabular-nums">
                MRP {formatRupees(product.mrp)}
              </span>
              <span className="product-card__saving-text tabular-nums">
                Save {formatRupees(savingsPaise)}
              </span>
            </>
          )}
        </div>

        <div className={`product-card__stock product-card__stock--${stockMeta.tone}`}>
          <StockIcon size={15} aria-hidden="true" />
          <span>{stockMeta.label}</span>
        </div>

        <div className="product-card__actions">
          {cartEntry ? (
            <div className="qty-stepper" aria-label={`Quantity controls for ${product.name}`}>
              <button
                type="button"
                onClick={() => updateCartQuantity(product.id, cartEntry.quantity - 1)}
                aria-label={`Decrease quantity of ${product.name}`}
              >
                <Minus size={16} />
              </button>
              <span className="tabular-nums">{cartEntry.quantity} in basket</span>
              <button
                type="button"
                onClick={() => updateCartQuantity(product.id, cartEntry.quantity + 1)}
                aria-label={`Increase quantity of ${product.name}`}
              >
                <Plus size={16} />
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
              {product.availability === 'OUT_OF_STOCK' ? 'Currently Out of Stock' : 'Add to Basket'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
