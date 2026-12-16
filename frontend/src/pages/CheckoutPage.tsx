import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, QrCode, ShieldCheck, Upload } from 'lucide-react';
import type { Order, PaymentMethod } from '@shared/schemas';
import { useStore } from '../context/StoreContext';
import { formatRupees } from '../utils/money';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    deliveryAreas,
    storeSettings,
    calculateCheckoutSummary,
    submitOrder,
  } = useStore();

  const activeAreas = useMemo(() => deliveryAreas.filter((a) => a.active), [deliveryAreas]);
  const [selectedAreaId, setSelectedAreaId] = useState<string>(activeAreas[0]?.id ?? '');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryLandmark, setDeliveryLandmark] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [upiTransactionNote, setUpiTransactionNote] = useState('');
  const [upiScreenshotFileName, setUpiScreenshotFileName] = useState<string | null>(null);
  const [upiScreenshotPreviewUrl, setUpiScreenshotPreviewUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [idempotencyKey] = useState<string>(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  const summary = calculateCheckoutSummary(selectedAreaId);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setUpiScreenshotFileName(null);
      setUpiScreenshotPreviewUrl(null);
      return;
    }

    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Please upload a PNG, JPG, or WEBP screenshot.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Screenshot must be under 5 MB.');
      return;
    }

    setUpiScreenshotFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUpiScreenshotPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!customerName.trim() || customerName.trim().length < 2) {
      errs.customerName = 'Please enter your full name.';
    }
    if (!/^[0-9+\-\s]{10,15}$/.test(customerPhone.trim())) {
      errs.customerPhone = 'Please enter a valid 10-digit mobile number.';
    }
    if (!selectedAreaId || !summary.area) {
      errs.selectedAreaId = 'Please select a delivery zone or counter pickup.';
    }
    if (selectedAreaId !== 'area-store-pickup' && deliveryAddress.trim().length < 8) {
      errs.deliveryAddress = 'Please enter your full house/flat number and street address.';
    }
    if (!summary.meetsMinimum) {
      errs.minimum = `Add ${formatRupees(summary.minimumShortfallPaise)} more to meet the minimum order for this area.`;
    }
    if (paymentMethod === 'UPI_QR' && !upiScreenshotFileName && !upiTransactionNote.trim()) {
      errs.upi = 'Please attach your UPI payment screenshot or enter the UTR reference number.';
    }

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const order = submitOrder({
      idempotencyKey,
      customerName,
      customerPhone,
      deliveryAddress:
        selectedAreaId === 'area-store-pickup' && !deliveryAddress.trim()
          ? 'Self-Pickup at Samarth Bhandar Counter'
          : deliveryAddress,
      deliveryLandmark,
      deliveryAreaId: selectedAreaId,
      orderNotes,
      paymentMethod,
      upiTransactionNote,
      upiScreenshotFileName,
      upiScreenshotPreviewUrl,
    });
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    const whatsappMessage = encodeURIComponent(
      `Hello ${storeSettings.storeName}, I placed order ${confirmedOrder.orderRef} for ${formatRupees(confirmedOrder.totalPaise)} (${confirmedOrder.paymentMethod === 'COD' ? 'Cash on Delivery' : 'UPI QR - Verification Pending'}). Name: ${confirmedOrder.customerName}`,
    );

    return (
      <section className="section-block">
        <div className="container" style={{ maxWidth: '720px' }}>
          <div className="paper-panel" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
              <CheckCircle2 size={28} color="var(--forest-olive-deep)" aria-hidden="true" />
              <div>
                <h1 style={{ fontSize: '1.6rem', margin: 0 }}>Order Submitted for Store Confirmation</h1>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--cocoa-muted)' }}>
                  Order Reference: <strong className="tabular-nums">{confirmedOrder.orderRef}</strong>
                </p>
              </div>
            </div>

            <div
              className="paper-panel-dashed"
              style={{ padding: '1rem', marginBottom: '1.15rem', background: 'var(--paper-cream)' }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.5rem' }}>
                <span className="badge badge-wheat">Order Status: {confirmedOrder.orderStatus}</span>
                <span className="badge badge-leaf">Payment Status: {confirmedOrder.paymentStatus}</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--cocoa-brown)' }}>
                {confirmedOrder.paymentMethod === 'UPI_QR'
                  ? 'Your UPI screenshot has been attached for manual verification by store staff. Uploading a screenshot does not mark the payment as paid automatically.'
                  : 'Pay Cash or UPI upon delivery / pickup after store staff confirm item availability.'}
              </p>
            </div>

            <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Order Snapshot</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1rem', display: 'grid', gap: '0.4rem' }}>
              {confirmedOrder.items.map((item) => (
                <li
                  key={item.productId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderBottom: '1px dashed var(--cocoa-line)',
                    paddingBottom: '0.35rem',
                    fontSize: '0.92rem',
                  }}
                >
                  <span>
                    {item.name} ({item.unit}) × {item.quantity}
                  </span>
                  <strong className="tabular-nums">{formatRupees(item.lineTotalPaise)}</strong>
                </li>
              ))}
            </ul>

            <div style={{ display: 'grid', gap: '0.3rem', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span className="tabular-nums">{formatRupees(confirmedOrder.subtotalPaise)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Delivery Charge</span>
                <span className="tabular-nums">
                  {confirmedOrder.deliveryChargePaise === 0
                    ? 'Free'
                    : formatRupees(confirmedOrder.deliveryChargePaise)}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  borderTop: '1.5px solid var(--cocoa-line-strong)',
                  paddingTop: '0.45rem',
                }}
              >
                <span>Total Payable</span>
                <span className="tabular-nums">{formatRupees(confirmedOrder.totalPaise)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <a
                href={`https://wa.me/${storeSettings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${whatsappMessage}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-olive"
              >
                <MessageCircle size={17} aria-hidden="true" />
                Share Order Ref on WhatsApp
              </a>
              <Link to="/shop" className="btn btn-secondary">
                Continue Shopping
              </Link>
              <Link to="/admin/orders" className="btn btn-ghost">
                Inspect in Admin Orders
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="section-block">
        <div className="container" style={{ maxWidth: '640px', textAlign: 'center' }}>
          <div className="paper-panel" style={{ padding: '2.25rem 1.5rem' }}>
            <h1 style={{ fontSize: '1.55rem', marginBottom: '0.5rem' }}>Your Basket is Empty</h1>
            <p style={{ color: 'var(--cocoa-muted)', marginBottom: '1.25rem' }}>
              Add groceries or homemade snacks before proceeding to checkout.
            </p>
            <Link to="/shop" className="btn btn-primary">
              Browse Catalogue
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-block">
      <div className="container">
        <div className="section-head">
          <div>
            <h1>Checkout</h1>
            <p>
              Clean, straightforward order confirmation. Totals and delivery charges are recalculated
              from current store records.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.5rem',
            alignItems: 'start',
          }}
        >
          {/* Left column: Customer & Payment */}
          <div className="paper-panel" style={{ padding: '1.4rem' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>1. Customer &amp; Delivery Details</h2>

            <div className="field-group">
              <label htmlFor="chk-name" className="field-label">
                Full Name *
              </label>
              <input
                id="chk-name"
                type="text"
                className="field-input"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
              {formErrors.customerName && (
                <span className="field-error" role="alert">{formErrors.customerName}</span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="chk-phone" className="field-label">
                Mobile / WhatsApp Number *
              </label>
              <input
                id="chk-phone"
                type="tel"
                className="field-input"
                placeholder="10-digit mobile number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
              />
              {formErrors.customerPhone && (
                <span className="field-error" role="alert">{formErrors.customerPhone}</span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="chk-area" className="field-label">
                Delivery Area or Counter Pickup *
              </label>
              <select
                id="chk-area"
                className="field-select"
                value={selectedAreaId}
                onChange={(e) => setSelectedAreaId(e.target.value)}
              >
                {activeAreas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name} ({area.deliveryChargePaise === 0 ? 'Free' : formatRupees(area.deliveryChargePaise)})
                  </option>
                ))}
              </select>
              {summary.area && (
                <span className="field-hint">
                  {summary.area.pincodeOrLandmark} · {summary.area.estimatedWindow}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="chk-address" className="field-label">
                Delivery Address {selectedAreaId === 'area-store-pickup' ? '(Optional for Pickup)' : '*'}
              </label>
              <textarea
                id="chk-address"
                className="field-textarea"
                placeholder="House / Flat no., Building, Lane"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
              />
              {formErrors.deliveryAddress && (
                <span className="field-error" role="alert">{formErrors.deliveryAddress}</span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="chk-landmark" className="field-label">
                Landmark &amp; Packing Notes (Optional)
              </label>
              <input
                id="chk-landmark"
                type="text"
                className="field-input"
                placeholder="e.g. Near Temple Gate / Pack dal separately"
                value={deliveryLandmark}
                onChange={(e) => setDeliveryLandmark(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="chk-notes" className="field-label">
                Additional Order Note (Optional)
              </label>
              <input
                id="chk-notes"
                type="text"
                className="field-input"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
              />
            </div>

            <hr className="stitched-divider" />

            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>2. Payment Method</h2>

            <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1rem' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: paymentMethod === 'COD' ? '2px solid var(--cocoa-ink)' : '1.5px solid var(--cocoa-line-strong)',
                  background: paymentMethod === 'COD' ? 'var(--butter-wash)' : '#FFFDF9',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  style={{ marginTop: '0.2rem' }}
                />
                <span>
                  <strong>Cash on Delivery / Pay at Pickup</strong>
                  <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--cocoa-muted)' }}>
                    Status starts as PAY_ON_DELIVERY after store confirms stock.
                  </span>
                </span>
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: paymentMethod === 'UPI_QR' ? '2px solid var(--cocoa-ink)' : '1.5px solid var(--cocoa-line-strong)',
                  background: paymentMethod === 'UPI_QR' ? 'var(--butter-wash)' : '#FFFDF9',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="UPI_QR"
                  checked={paymentMethod === 'UPI_QR'}
                  onChange={() => setPaymentMethod('UPI_QR')}
                  style={{ marginTop: '0.2rem' }}
                />
                <span>
                  <strong>UPI QR Payment + Screenshot Upload</strong>
                  <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--cocoa-muted)' }}>
                    Scan store UPI QR and attach your payment screenshot for manual staff verification.
                  </span>
                </span>
              </label>
            </div>

            {paymentMethod === 'UPI_QR' && (
              <div
                className="paper-panel-dashed"
                style={{ padding: '1rem', background: 'var(--paper-cream)', display: 'grid', gap: '0.85rem' }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '124px',
                      height: '124px',
                      background: '#FFFDF9',
                      border: '1.5px solid var(--cocoa-ink)',
                      borderRadius: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      padding: '0.5rem',
                    }}
                  >
                    <QrCode size={52} aria-hidden="true" />
                    <span style={{ fontSize: '0.68rem', color: 'var(--cocoa-muted)', marginTop: '0.25rem' }}>
                      QR Placeholder
                    </span>
                  </div>
                  <div style={{ flex: '1 1 200px' }}>
                    <div style={{ fontSize: '0.82rem', color: 'var(--cocoa-muted)' }}>
                      Payee Name: <strong>{storeSettings.upiPayeeName}</strong>
                    </div>
                    <div style={{ fontSize: '0.95rem', margin: '0.2rem 0' }}>
                      UPI ID: <strong>{storeSettings.upiId}</strong>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--cocoa-muted)' }}>
                      {storeSettings.upiQrPlaceholderNote}
                    </p>
                  </div>
                </div>

                <div className="field-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="chk-upi-file" className="field-label">
                    Upload UPI Payment Screenshot (PNG / JPG / WEBP, max 5 MB)
                  </label>
                  <label
                    htmlFor="chk-upi-file"
                    className="btn btn-secondary btn-sm"
                    style={{ width: 'fit-content' }}
                  >
                    <Upload size={15} aria-hidden="true" />
                    {upiScreenshotFileName ? `Selected: ${upiScreenshotFileName}` : 'Choose Screenshot'}
                  </label>
                  <input
                    id="chk-upi-file"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  {uploadError && (
                    <span className="field-error" role="alert">{uploadError}</span>
                  )}
                  {upiScreenshotPreviewUrl && (
                    <img
                      src={upiScreenshotPreviewUrl}
                      alt="Uploaded UPI screenshot preview"
                      style={{
                        marginTop: '0.5rem',
                        maxHeight: '160px',
                        width: 'auto',
                        borderRadius: '6px',
                        border: '1px solid var(--cocoa-line-strong)',
                      }}
                    />
                  )}
                </div>

                <div className="field-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="chk-utr" className="field-label">
                    UPI Transaction ID / UTR Note (Optional)
                  </label>
                  <input
                    id="chk-utr"
                    type="text"
                    className="field-input"
                    placeholder="12-digit UTR or payment reference"
                    value={upiTransactionNote}
                    onChange={(e) => setUpiTransactionNote(e.target.value)}
                  />
                </div>

                {formErrors.upi && (
                  <span className="field-error" role="alert">{formErrors.upi}</span>
                )}
              </div>
            )}
          </div>

          {/* Right column: Calm Order Summary */}
          <aside className="paper-panel" style={{ padding: '1.4rem' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Order Summary</h2>

            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1rem', display: 'grid', gap: '0.5rem' }}>
              {summary.validItems.map(({ product, quantity, lineTotalPaise }) => (
                <li
                  key={product.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    fontSize: '0.9rem',
                    borderBottom: '1px dashed var(--cocoa-line)',
                    paddingBottom: '0.45rem',
                  }}
                >
                  <span>
                    {product.name} ({product.unit}) × {quantity}
                  </span>
                  <strong className="tabular-nums">{formatRupees(lineTotalPaise)}</strong>
                </li>
              ))}
            </ul>

            <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.92rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Items Subtotal</span>
                <span className="tabular-nums">{formatRupees(summary.subtotalPaise)}</span>
              </div>
              {summary.mrpSavingsPaise > 0 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: 'var(--forest-olive-deep)',
                    fontWeight: 600,
                  }}
                >
                  <span>Savings vs MRP</span>
                  <span className="tabular-nums">-{formatRupees(summary.mrpSavingsPaise)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Delivery Charge</span>
                <span className="tabular-nums">
                  {summary.deliveryChargePaise === 0
                    ? 'Free'
                    : formatRupees(summary.deliveryChargePaise)}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.18rem',
                  fontWeight: 700,
                  borderTop: '1.5px solid var(--cocoa-line-strong)',
                  paddingTop: '0.6rem',
                  marginTop: '0.2rem',
                }}
              >
                <span>Final Total</span>
                <span className="tabular-nums">{formatRupees(summary.totalPaise)}</span>
              </div>
            </div>

            {!summary.meetsMinimum && (
              <div
                role="alert"
                style={{
                  marginTop: '0.9rem',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--soft-apricot-wash)',
                  border: '1px solid var(--cinnamon)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                Minimum order for this delivery area is {formatRupees(summary.area?.minimumOrderPaise ?? 0)}.
                Add {formatRupees(summary.minimumShortfallPaise)} more or switch to Self-Pickup.
              </div>
            )}

            {formErrors.minimum && (
              <div className="field-error" style={{ marginTop: '0.6rem' }} role="alert">
                {formErrors.minimum}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1.15rem' }}
              disabled={!summary.meetsMinimum}
            >
              Submit Order ({formatRupees(summary.totalPaise)})
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                marginTop: '0.85rem',
                fontSize: '0.78rem',
                color: 'var(--cocoa-muted)',
              }}
            >
              <ShieldCheck size={16} aria-hidden="true" />
              <span>
                Frontend preview: order enters AWAITING_STORE_CONFIRMATION. Connect backend API for
                persistent server checkout.
              </span>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
};
