import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupees } from '../../utils/money';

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
      aria-label="Your shopping cart"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 110,
        background: 'rgba(20, 30, 21, 0.42)',
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={() => setIsCartOpen(false)}
    >
      <aside
        style={{
          width: '100%',
          maxWidth: '420px',
          height: '100%',
          background: 'var(--surface)',
          borderLeft: '1px solid var(--outline-variant)',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--outline-variant)',
            background: 'var(--surface-low)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '20px' }}>Your Shopping Cart</h2>
            <p style={{ margin: 0, fontSize: '12px', color: 'var(--on-surface-variant)' }}>
              Prices &amp; stock are verified before dispatch
            </p>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '56px',
                  height: '56px',
                  borderRadius: '9999px',
                  background: 'var(--tint-mint)',
                  color: 'var(--primary)',
                  marginBottom: '12px',
                }}
              >
                <ShoppingBag size={24} />
              </span>
              <h3 style={{ marginBottom: '6px', fontSize: '20px' }}>Your cart is empty</h3>
              <p style={{ fontSize: '14px', color: 'var(--on-surface-variant)', marginBottom: '20px' }}>
                Add everyday groceries, spices, or homemade snacks to start your order.
              </p>
              <Link
                to="/shop"
                className="btn btn-primary"
                onClick={() => setIsCartOpen(false)}
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '12px' }}>
              {cart.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                return (
                  <li
                    key={item.productId}
                    className="paper-panel"
                    style={{
                      padding: '12px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <div>
                        <Link
                          to={`/product/${product.id}`}
                          onClick={() => setIsCartOpen(false)}
                          style={{ fontWeight: 700, fontSize: '14px', color: 'var(--on-surface)' }}
                        >
                          {product.name}
                        </Link>
                        <div style={{ fontSize: '12px', color: 'var(--on-surface-variant)' }}>
                          {product.unit} · {formatRupees(product.sellingPrice)} each
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div className="qty-stepper" style={{ minHeight: '32px' }}>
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

                      <strong className="tabular-nums" style={{ fontSize: '15px', color: 'var(--primary)' }}>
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
              padding: '16px 20px 20px',
              borderTop: '1px solid var(--outline-variant)',
              background: 'var(--surface-low)',
              display: 'grid',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: 'var(--on-surface-variant)' }}>Subtotal</span>
              <strong className="tabular-nums">{formatRupees(cartSubtotalPaise)}</strong>
            </div>
            {cartSavingsPaise > 0 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  color: 'var(--primary)',
                  fontWeight: 700,
                }}
              >
                <span>Savings vs MRP</span>
                <span className="tabular-nums">-{formatRupees(cartSavingsPaise)}</span>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <Link
                to="/cart"
                className="btn btn-secondary"
                onClick={() => setIsCartOpen(false)}
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                className="btn btn-primary"
                onClick={() => setIsCartOpen(false)}
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
