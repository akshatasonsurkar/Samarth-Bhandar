import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Leaf,
  Minus,
  Plus,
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
        label: qty !== null ? `In Stock (${qty} left)` : 'In Stock',
        tone: 'in' as const,
        Icon: CheckCircle2,
      };
    case 'LIMITED':
      return {
        label: qty !== null ? `Only ${qty} left` : 'Limited Stock',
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
        label: 'Check at store',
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

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { cart, categories, addToCart, updateCartQuantity } = useStore();
  const cartEntry = cart.find((c) => c.productId === product.id);
  const categoryName =
    categories.find((c) => c.id === product.categoryId)?.name ?? 'Groceries';

  const { discountPercent, hasGenuineSaving } = calculateSavings(
    product.mrp,
    product.sellingPrice,
  );
  const stockMeta = getAvailabilityMeta(product.availability, product.stockQuantity);
  const StockIcon = stockMeta.Icon;

  const renderPlaceholderArt = () => {
    if (product.source === 'LOCAL') return <SteelDabbaIllustration size={68} />;
    if (product.categoryId === 'groceries-staples') return <GrainSackIllustration size={68} />;
    if (product.categoryId === 'household-care' || product.categoryId === 'personal-care') {
      return <ClothBagIllustration size={68} />;
    }
    return <BotanicalSprig size={56} />;
  };

  return (
    <article className="product-card">
      <Link
        to={`/product/${product.id}`}
        className="product-card__media"
        aria-label={`View details for ${product.name}`}
      >
        <div className="product-card__badges">
          {hasGenuineSaving ? (
            <span className="product-card__save-badge tabular-nums">
              Save {discountPercent}%
            </span>
          ) : (
            <span />
          )}

          {product.source === 'LOCAL' && (
            <span className="product-card__source-badge">
              <Leaf size={10} aria-hidden="true" />
              {product.isHandmadeConfirmed ? 'Homemade' : 'Local'}
            </span>
          )}
        </div>

        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} />
        ) : (
          <div className="product-card__placeholder-icon">
            {renderPlaceholderArt()}
            <span className="product-card__placeholder-label">Photo coming soon</span>
          </div>
        )}
      </Link>

      <div className="product-card__body">
        <span className="product-card__category">{categoryName}</span>

        <Link to={`/product/${product.id}`} className="product-card__title">
          {product.name}
        </Link>

        <p className="product-card__meta">
          {[product.companyName, product.unit].filter(Boolean).join(' · ') ||
            'Samarth Bhandar'}
        </p>

        <div className={`product-card__stock product-card__stock--${stockMeta.tone}`}>
          <StockIcon size={12} aria-hidden="true" />
          <span>{stockMeta.label}</span>
        </div>

        <div className="product-card__footer">
          <div className="product-card__price-col">
            <span className="product-card__selling tabular-nums">
              {formatRupees(product.sellingPrice)}
            </span>
            {hasGenuineSaving && (
              <span className="product-card__mrp tabular-nums">
                {formatRupees(product.mrp)}
              </span>
            )}
          </div>

          {cartEntry ? (
            <div
              className="product-card__stepper"
              aria-label={`Quantity controls for ${product.name}`}
            >
              <button
                type="button"
                onClick={() => updateCartQuantity(product.id, cartEntry.quantity - 1)}
                aria-label={`Decrease quantity of ${product.name}`}
              >
                <Minus size={14} />
              </button>
              <span className="tabular-nums">{cartEntry.quantity}</span>
              <button
                type="button"
                onClick={() => updateCartQuantity(product.id, cartEntry.quantity + 1)}
                aria-label={`Increase quantity of ${product.name}`}
              >
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="product-card__add-btn"
              disabled={product.availability === 'OUT_OF_STOCK'}
              onClick={() => addToCart(product.id, 1)}
            >
              <Plus size={14} aria-hidden="true" />
              {product.availability === 'OUT_OF_STOCK' ? 'Out' : 'Add'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
