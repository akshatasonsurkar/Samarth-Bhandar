import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupees, rupeesToPaise } from '../../utils/money';

export const AdminSettingsPage: React.FC = () => {
  const {
    storeSettings,
    updateStoreSettings,
    deliveryAreas,
    saveDeliveryArea,
    offers,
    saveOffer,
  } = useStore();

  const [form, setForm] = useState(storeSettings);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSettings({ ...form, isPlaceholderConfig: false });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>
          Store Settings, Delivery Areas &amp; Offers
        </h1>
        <p style={{ margin: 0, color: 'var(--cocoa-muted)' }}>
          Replace owner placeholders with real Samarth Bhandar address, WhatsApp, UPI ID, delivery
          rules, and offer terms.
        </p>
      </div>

      <form className="paper-panel" style={{ padding: '1.35rem' }} onSubmit={handleSaveSettings}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Store Identity &amp; Contact</h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '0.85rem',
          }}
        >
          <div className="field-group">
            <label className="field-label" htmlFor="st-name">Store Name</label>
            <input
              id="st-name"
              className="field-input"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="st-phone">Phone Number</label>
            <input
              id="st-phone"
              className="field-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="st-wa">WhatsApp Number (digits with 91)</label>
            <input
              id="st-wa"
              className="field-input"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="st-upi">UPI ID</label>
            <input
              id="st-upi"
              className="field-input"
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="st-hours">Opening Hours</label>
            <input
              id="st-hours"
              className="field-input"
              value={form.openingHours}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="st-deliv-time">Delivery Timings</label>
            <input
              id="st-deliv-time"
              className="field-input"
              value={form.deliveryTimings}
              onChange={(e) => setForm({ ...form, deliveryTimings: e.target.value })}
            />
          </div>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="st-addr">Store Address</label>
          <input
            id="st-addr"
            className="field-input"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="st-loyalty">Membership / Loyalty Terms</label>
          <input
            id="st-loyalty"
            className="field-input"
            value={form.loyaltyTerms}
            onChange={(e) => setForm({ ...form, loyaltyTerms: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <button type="submit" className="btn btn-primary btn-sm">
            <Save size={15} aria-hidden="true" />
            Save Store Settings
          </button>
          {savedBanner && (
            <span style={{ color: 'var(--forest-olive-deep)', fontWeight: 600, fontSize: '0.88rem' }}>
              Settings updated in preview state!
            </span>
          )}
        </div>
      </form>

      <div className="paper-panel" style={{ padding: '1.35rem' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Delivery Areas &amp; Charges</h2>
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {deliveryAreas.map((area) => (
            <div
              key={area.id}
              className="paper-panel-dashed"
              style={{
                padding: '0.85rem 1rem',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: '0.75rem',
                alignItems: 'center',
              }}
            >
              <div>
                <strong>{area.name}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--cocoa-muted)' }}>
                  Min: {formatRupees(area.minimumOrderPaise)} · Charge: {formatRupees(area.deliveryChargePaise)} · {area.estimatedWindow}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  saveDeliveryArea({
                    ...area,
                    deliveryChargePaise: area.deliveryChargePaise === 0 ? rupeesToPaise(20) : 0,
                  })
                }
              >
                Toggle Free / Paid ({formatRupees(area.deliveryChargePaise)})
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="paper-panel" style={{ padding: '1.35rem' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Configurable Offers</h2>
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="paper-panel-dashed"
              style={{
                padding: '0.85rem 1rem',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: '0.75rem',
                alignItems: 'center',
              }}
            >
              <div>
                <strong>{offer.title}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--cocoa-muted)' }}>
                  {offer.subtitle}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => saveOffer({ ...offer, active: !offer.active })}
              >
                {offer.active ? 'Active (Pause)' : 'Paused (Activate)'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
