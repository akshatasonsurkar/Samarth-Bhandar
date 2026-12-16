import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupees } from '../../utils/money';
import { DadiMascot } from '../mascot/DadiMascot';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    getProductById,
    updateCartQuantity,
    removeFromCart,
    cartSubtotalPaise,
    cartSavingsPaise,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your grocery basket"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 110,
        background: 'rgba(74, 49, 41, 0.5)',
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={() => setIsCartOpen(false)}
    >
      <aside
        style={{
          width: '100%',
          maxWidth: '430px',
          height: '100%',
          background: 'var(--paper-cream)',
          borderLeft: '2px solid var(--cocoa-ink)',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '1rem 1.25rem',
            borderBottom: '1.5px dashed var(--cocoa-line-strong)',
            background: 'var(--warm-ivory)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Your Grocery Basket</h2>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--cocoa-muted)' }}>
              Prices &amp; stock are verified again at checkout
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close basket"
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.25rem' }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <DadiMascot
                pose="packing"
                size={130}
                title="Empty basket illustration"
                description="Dadi holding an empty grocery bag waiting for your items."
              />
              <h3 style={{ marginTop: '0.75rem', marginBottom: '0.35rem' }}>
                Your basket is empty
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--cocoa-muted)', marginBottom: '1.2rem' }}>
                Add everyday groceries, spices, or homemade snacks to start your order.
              </p>
              <Link
                to="/shop"
                className="btn btn-primary"
                onClick={() => setIsCartOpen(false)}
              >
                Browse Catalogue
              </Link>
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.8rem' }}>
              {cart.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                return (
                  <li
                    key={item.productId}
                    className="paper-panel"
                    style={{
                      padding: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{product.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--cocoa-muted)' }}>
                          {product.unit} · {formatRupees(product.sellingPrice)} each
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name} from basket`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div className="qty-stepper" style={{ width: '130px', minHeight: '36px' }}>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                          aria-label={`Decrease ${product.name}`}
                          style={{ width: '30px', height: '30px' }}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                          aria-label={`Increase ${product.name}`}
                          style={{ width: '30px', height: '30px' }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <strong className="tabular-nums" style={{ fontSize: '1rem' }}>
                        {formatRupees(product.sellingPrice * item.quantity)}
                      </strong>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div
            style={{
              padding: '1rem 1.25rem 1.25rem',
              borderTop: '1.5px solid var(--cocoa-line-strong)',
              background: 'var(--warm-ivory)',
              display: 'grid',
              gap: '0.65rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
              <span>Subtotal</span>
              <strong className="tabular-nums">{formatRupees(cartSubtotalPaise)}</strong>
            </div>
            {cartSavingsPaise > 0 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.86rem',
                  color: 'var(--forest-olive-deep)',
                  fontWeight: 600,
                }}
              >
                <span>Savings vs MRP</span>
                <span className="tabular-nums">-{formatRupees(cartSavingsPaise)}</span>
              </div>
            )}
            <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--cocoa-muted)' }}>
              Delivery charges &amp; area minimums are calculated cleanly at checkout.
            </p>
            <Link
              to="/checkout"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => setIsCartOpen(false)}
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
};
