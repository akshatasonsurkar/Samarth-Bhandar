import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatRupees } from '../utils/money';
import {
  BotanicalSprig,
  ClothBagIllustration,
  GrainSackIllustration,
  SteelDabbaIllustration,
} from '../components/illustrations/StoreIllustrations';
import './CartPage.css';

export const CartPage: React.FC = () => {
  const {
    cart,
    products,
    deliveryAreas,
    cartSubtotalPaise,
    cartSavingsPaise,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  const [promoCode, setPromoCode] = useState('');
  const [promoNotice, setPromoNotice] = useState<string | null>(null);

  const items = useMemo(
    () =>
      cart
        .map((entry) => {
          const product = products.find((p) => p.id === entry.productId);
          return product ? { product, quantity: entry.quantity } : null;
        })
        .filter((x): x is { product: (typeof products)[number]; quantity: number } => x !== null),
    [cart, products],
  );

  // Pick the lowest non-zero free-delivery threshold for the progress banner
  const freeThresholdPaise = useMemo(() => {
    const thresholds = deliveryAreas
      .filter((a) => a.active && a.freeDeliveryAbovePaise !== null && a.freeDeliveryAbovePaise > 0)
      .map((a) => a.freeDeliveryAbovePaise as number);
    return thresholds.length > 0 ? Math.min(...thresholds) : 50000;
  }, [deliveryAreas]);

  const shortfallPaise = Math.max(0, freeThresholdPaise - cartSubtotalPaise);
  const progressPct = Math.min(100, Math.round((cartSubtotalPaise / freeThresholdPaise) * 100));
  const estDeliveryPaise = shortfallPaise === 0 ? 0 : 3000;
  const estTotalPaise = cartSubtotalPaise + estDeliveryPaise;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    setPromoNotice('Promo codes are applied during store confirmation at checkout.');
  };

  if (items.length === 0) {
    return (
      <section className="section-block">
        <div className="container" style={{ maxWidth: 640, textAlign: 'center' }}>
          <div className="paper-panel" style={{ padding: '3rem 2rem' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '9999px',
                background: 'var(--tint-mint)',
                color: 'var(--primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
              aria-hidden="true"
            >
              <ShoppingBag size={28} />
            </div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>
              Your cart is empty
            </h1>
            <p style={{ color: 'var(--on-surface-variant)', marginBottom: '1.5rem' }}>
              Browse daily groceries and freshly packed homemade staples to fill your basket.
            </p>
            <Link to="/shop" className="btn btn-primary">
              Start Shopping
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-block">
      <div className="container">
        <div className="cart-page-header">
          <div>
            <h1>Your Shopping Cart</h1>
            <p style={{ margin: '0.25rem 0 0', fontSize: 14, color: 'var(--on-surface-variant)' }}>
              {items.reduce((sum, i) => sum + i.quantity, 0)} items ready for checkout
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link to="/shop" className="btn btn-secondary btn-sm">
              <ArrowLeft size={14} aria-hidden="true" />
              Continue Shopping
            </Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearCart}>
              Clear Cart
            </button>
          </div>
        </div>

        <div className="cart-layout">
          {/* Left 8 cols */}
          <div className="cart-main">
            <div className="cart-shipping-banner">
              <div className="cart-shipping-banner__top">
                <Truck size={18} aria-hidden="true" />
                {shortfallPaise === 0 ? (
                  <span>
                    You have unlocked <strong>free local delivery</strong> for eligible areas!
                  </span>
                ) : (
                  <span>
                    Add <strong className="tabular-nums">{formatRupees(shortfallPaise)}</strong> more
                    for free local delivery (eligible zones).
                  </span>
                )}
              </div>
              <div className="cart-progress-track" aria-hidden="true">
                <div className="cart-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="cart-items-list">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="cart-item-row">
                  <Link to={`/product/${product.id}`} className="cart-item-thumb">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} />
                    ) : product.source === 'LOCAL' ? (
                      <SteelDabbaIllustration size={46} />
                    ) : product.categoryId === 'groceries-staples' ? (
                      <GrainSackIllustration size={46} />
                    ) : product.categoryId === 'household-care' ||
                      product.categoryId === 'personal-care' ? (
                      <ClothBagIllustration size={46} />
                    ) : (
                      <BotanicalSprig size={40} />
                    )}
                  </Link>

                  <div className="cart-item-details">
                    <Link to={`/product/${product.id}`} className="cart-item-title">
                      {product.name}
                    </Link>
                    <div className="cart-item-meta">
                      {[product.companyName, product.unit].filter(Boolean).join(' · ')}
                    </div>
                    <div
                      className="tabular-nums"
                      style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', marginTop: 4 }}
                    >
                      {formatRupees(product.sellingPrice)} each
                    </div>
                  </div>

                  <div className="cart-item-right">
                    <div className="qty-stepper" aria-label={`Quantity for ${product.name}`}>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, quantity - 1)}
                        aria-label={`Decrease quantity of ${product.name}`}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="tabular-nums">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, quantity + 1)}
                        aria-label={`Increase quantity of ${product.name}`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div className="cart-item-total tabular-nums">
                      {formatRupees(product.sellingPrice * quantity)}
                    </div>

                    <button
                      type="button"
                      className="cart-remove-btn"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 4 cols: Order Summary */}
          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <form className="cart-promo-form" onSubmit={handleApplyPromo}>
              <input
                type="text"
                className="field-input mono-text"
                placeholder="PROMO CODE"
                aria-label="Promo code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                style={{ fontSize: 13 }}
              />
              <button type="submit" className="btn btn-secondary btn-sm">
                Apply
              </button>
            </form>
            {promoNotice && (
              <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', margin: 0 }}>
                {promoNotice}
              </p>
            )}

            <div className="cart-summary-rows">
              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--on-surface)' }}>
                  {formatRupees(cartSubtotalPaise)}
                </span>
              </div>

              {cartSavingsPaise > 0 && (
                <div className="cart-summary-row">
                  <span>MRP Savings</span>
                  <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    −{formatRupees(cartSavingsPaise)}
                  </span>
                </div>
              )}

              <div className="cart-summary-row">
                <span>Est. Delivery</span>
                <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--on-surface)' }}>
                  {estDeliveryPaise === 0 ? 'Free' : formatRupees(estDeliveryPaise)}
                </span>
              </div>
            </div>

            <div className="cart-summary-total">
              <span>Estimated Total</span>
              <strong className="tabular-nums">{formatRupees(estTotalPaise)}</strong>
            </div>

            <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', margin: 0 }}>
              Exact delivery fee is calculated based on your selected neighbourhood area at
              checkout.
            </p>

            <Link to="/checkout" className="btn btn-primary" style={{ width: '100%' }}>
              Proceed to Checkout
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
};
