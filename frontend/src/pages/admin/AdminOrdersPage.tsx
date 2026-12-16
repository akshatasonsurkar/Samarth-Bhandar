import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { OrderStatus } from '@shared/schemas';
import { useStore } from '../../context/StoreContext';
import { formatRupees } from '../../utils/money';

const ORDER_STATUSES: OrderStatus[] = [
  'PLACED',
  'AWAITING_STORE_CONFIRMATION',
  'CONFIRMED',
  'PREPARING',
  'READY_FOR_DISPATCH',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export const AdminOrdersPage: React.FC = () => {
  const { orders, updateOrderStatus, verifyUpiPayment } = useStore();

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>
          Orders &amp; UPI Payment Verification
        </h1>
        <p style={{ margin: 0, color: 'var(--cocoa-muted)' }}>
          Order fulfillment status is kept separate from payment verification status. Never mark a
          UPI order paid until staff verify the credit in the store account.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="paper-panel-dashed" style={{ padding: '2rem', textAlign: 'center' }}>
          No orders yet. Place a test order from Checkout to preview the workflow.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {orders.map((order) => (
            <article key={order.id} className="paper-panel" style={{ padding: '1.25rem' }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  borderBottom: '1px dashed var(--cocoa-line)',
                  paddingBottom: '0.75rem',
                  marginBottom: '0.85rem',
                }}
              >
                <div>
                  <strong style={{ fontSize: '1.08rem' }} className="tabular-nums">
                    {order.orderRef}
                  </strong>
                  <div style={{ fontSize: '0.83rem', color: 'var(--cocoa-muted)' }}>
                    {order.customerName} · {order.customerPhone} · {order.deliveryAreaName}
                  </div>
                  <div style={{ fontSize: '0.83rem', color: 'var(--cocoa-brown)' }}>
                    Address: {order.deliveryAddress}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700 }} className="tabular-nums">
                    {formatRupees(order.totalPaise)}
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                    <span className="badge badge-neutral">{order.paymentMethod}</span>
                    <span
                      className={`badge ${
                        order.paymentStatus === 'VERIFIED'
                          ? 'badge-leaf'
                          : order.paymentStatus === 'REJECTED'
                            ? 'badge-blush'
                            : 'badge-pumpkin'
                      }`}
                    >
                      Payment: {order.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '1rem',
                  alignItems: 'start',
                }}
              >
                <div>
                  <strong style={{ fontSize: '0.88rem' }}>Order Items Snapshot</strong>
                  <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.15rem', fontSize: '0.85rem' }}>
                    {order.items.map((item) => (
                      <li key={item.productId}>
                        {item.name} ({item.unit}) × {item.quantity} — {formatRupees(item.lineTotalPaise)}
                      </li>
                    ))}
                  </ul>
                  {order.orderNotes && (
                    <p style={{ margin: '0.45rem 0 0', fontSize: '0.82rem', color: 'var(--cocoa-muted)' }}>
                      Note: {order.orderNotes}
                    </p>
                  )}
                </div>

                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label" style={{ fontSize: '0.82rem' }}>
                      Order Status
                    </label>
                    <select
                      className="field-select"
                      style={{ minHeight: '38px' }}
                      value={order.orderStatus}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {order.paymentMethod === 'UPI_QR' && (
                    <div
                      className="paper-panel-dashed"
                      style={{ padding: '0.75rem', background: 'var(--paper-cream)' }}
                    >
                      <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                        UPI Verification Panel
                      </div>
                      {order.upiTransactionNote && (
                        <div style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
                          Ref/UTR: <strong>{order.upiTransactionNote}</strong>
                        </div>
                      )}
                      {order.upiScreenshotFileName && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--cocoa-muted)', marginTop: '0.2rem' }}>
                          File: {order.upiScreenshotFileName}
                        </div>
                      )}
                      {order.upiScreenshotPreviewUrl && (
                        <img
                          src={order.upiScreenshotPreviewUrl}
                          alt={`UPI screenshot for ${order.orderRef}`}
                          style={{
                            marginTop: '0.45rem',
                            maxHeight: '140px',
                            borderRadius: '6px',
                            border: '1px solid var(--cocoa-line-strong)',
                          }}
                        />
                      )}
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-olive btn-sm"
                          onClick={() => verifyUpiPayment(order.id, 'VERIFIED')}
                        >
                          <CheckCircle2 size={14} /> Verify Payment
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => verifyUpiPayment(order.id, 'REJECTED')}
                        >
                          <XCircle size={14} /> Reject
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
