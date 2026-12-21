import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Coffee,
  Cookie,
  Flame,
  Home as HomeIcon,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Tag,
  Truck,
  Wheat,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/catalogue/ProductCard';
import { formatRupees } from '../utils/money';
import groceryPhoto from '../assets/samarth-grocery.png';
import './HomePage.css';

const CATEGORY_VISUALS: Record<
  string,
  { tint: 'mint' | 'cream' | 'sky' | 'peach' | 'rose'; Icon: React.FC<{ size?: number }> }
> = {
  'groceries-staples': { tint: 'cream', Icon: Wheat },
  'homemade-local': { tint: 'mint', Icon: Leaf },
  'snacks-biscuits': { tint: 'peach', Icon: Cookie },
  beverages: { tint: 'sky', Icon: Coffee },
  'household-care': { tint: 'mint', Icon: HomeIcon },
  'personal-care': { tint: 'rose', Icon: Sparkles },
  'devotional-pooja': { tint: 'cream', Icon: Flame },
};

type FilterTab = 'all' | 'local' | 'staples' | 'snacks' | 'household';

const FILTER_TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'local', label: 'Homemade & Local' },
  { id: 'staples', label: 'Staples' },
  { id: 'snacks', label: 'Snacks & Drinks' },
  { id: 'household', label: 'Household & Pooja' },
];

export const HomePage: React.FC = () => {
  const { products, categories, deliveryAreas, storeSettings } = useStore();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const activeProducts = useMemo(() => products.filter((p) => p.active), [products]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of activeProducts) {
      map[p.categoryId] = (map[p.categoryId] ?? 0) + 1;
    }
    return map;
  }, [activeProducts]);

  const bestSellers = useMemo(() => {
    return activeProducts
      .filter((p) => {
        switch (activeTab) {
          case 'local':
            return p.source === 'LOCAL' || p.categoryId === 'homemade-local';
          case 'staples':
            return p.categoryId === 'groceries-staples';
          case 'snacks':
            return p.categoryId === 'snacks-biscuits' || p.categoryId === 'beverages';
          case 'household':
            return (
              p.categoryId === 'household-care' ||
              p.categoryId === 'personal-care' ||
              p.categoryId === 'devotional-pooja'
            );
          default:
            return true;
        }
      })
      .slice(0, 8);
  }, [activeProducts, activeTab]);

  return (
    <>
      {/* 1. Editorial Hero Banner */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-banner">
            <div className="hero-banner__content">
              <span className="hero-status-pill">
                <Leaf size={14} aria-hidden="true" />
                Neighbourhood Grocery · Below-MRP Value
              </span>

              <h1 className="hero-banner__title">
                Everyday groceries, <span>honestly priced</span> for your home
              </h1>

              <p className="hero-banner__subtitle">
                Stock up on daily branded staples below MRP alongside freshly packed
                homemade flours, masalas, and local snacks — ready for neighbourhood
                delivery or quick counter pickup.
              </p>

              <div className="hero-banner__actions">
                <Link to="/shop" className="btn btn-accent">
                  Shop All Groceries
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/shop?source=LOCAL" className="btn btn-secondary">
                  Homemade &amp; Local
                </Link>
              </div>
            </div>

            <div className="hero-banner__media">
              <img
                src={groceryPhoto}
                alt="Assorted everyday Indian groceries including atta, dal, oil, spices, tea, and snacks"
              />
              <span className="hero-banner__media-caption">
                {storeSettings.deliveryTimings}
              </span>
            </div>
          </div>

          {/* Embedded Google Map for Store Location */}
          <div className="store-map-card" id="location">
            <div className="store-map-card__header">
              <div>
                <h3 style={{ fontSize: '16px', margin: 0 }}>Find Samarth Bhandar</h3>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--on-surface-variant)' }}>
                  Update your exact shop pin in Admin Settings anytime.
                </p>
              </div>
              <a
                href={
                  storeSettings.mapLink ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    storeSettings.storeName,
                  )}`
                }
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <MapPin size={14} aria-hidden="true" />
                Open in Google Maps
              </a>
            </div>
            <iframe
              className="store-map-frame"
              title="Samarth Bhandar Store Location Map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                storeSettings.mapLink || 'Samarth Bhandar Mumbai Maharashtra',
              )}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
            />
          </div>
        </div>
      </section>

      {/* 2. Browse All Categories */}
      <section className="home-section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Browse All Categories</h2>
              <p>Fresh local goods and daily essentials across every aisle.</p>
            </div>
            <Link to="/shop" className="btn btn-ghost btn-sm">
              View all products <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="categories-grid">
            {categories.map((cat) => {
              const visual = CATEGORY_VISUALS[cat.id] ?? { tint: 'mint', Icon: Leaf };
              const Icon = visual.Icon;
              const count = categoryCounts[cat.id] ?? 0;

              return (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.id}`}
                  className={`category-tile category-tile--${visual.tint}`}
                >
                  <span className="category-tile__icon" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                  <span className="category-tile__name">{cat.name}</span>
                  <span className="category-tile__count tabular-nums">
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Three-Column Promo Feature Cards */}
      <section className="home-section" style={{ paddingTop: '0.75rem' }}>
        <div className="container">
          <div className="promo-grid">
            <article className="promo-card promo-card--cream">
              <div className="promo-card__body">
                <div>
                  <span className="promo-card__eyebrow">Homemade Corner</span>
                  <h3 className="promo-card__title">Fresh flours &amp; local spice packs</h3>
                </div>
                <Link to="/shop?source=LOCAL" className="promo-card__cta">
                  Shop Now <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
              <div className="promo-card__visual" aria-hidden="true">
                <span className="promo-card__icon-circle">
                  <Leaf size={28} />
                </span>
              </div>
            </article>

            <article className="promo-card promo-card--sky">
              <div className="promo-card__body">
                <div>
                  <span className="promo-card__eyebrow">Everyday Savings</span>
                  <h3 className="promo-card__title">Branded staples priced below MRP</h3>
                </div>
                <Link to="/shop?category=groceries-staples" className="promo-card__cta">
                  Shop Now <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
              <div className="promo-card__visual" aria-hidden="true">
                <span className="promo-card__icon-circle">
                  <Tag size={26} />
                </span>
              </div>
            </article>

            <article className="promo-card promo-card--peach">
              <div className="promo-card__body">
                <div>
                  <span className="promo-card__eyebrow">Local Delivery</span>
                  <h3 className="promo-card__title">Fast doorstep slots &amp; pickup</h3>
                </div>
                <a href="#delivery" className="promo-card__cta">
                  See Slots <ArrowRight size={13} aria-hidden="true" />
                </a>
              </div>
              <div className="promo-card__visual" aria-hidden="true">
                <span className="promo-card__icon-circle" style={{ color: 'var(--secondary)' }}>
                  <Truck size={26} />
                </span>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. Daily Best Sellers Product Grid */}
      <section className="home-section" id="catalogue">
        <div className="container">
          <div className="bestsellers-header">
            <h2>Daily Best Sellers</h2>

            <div className="bestsellers-tabs" role="group" aria-label="Filter best sellers">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className="category-pill"
                  aria-pressed={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {bestSellers.length === 0 ? (
            <div className="paper-panel-dashed" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <p style={{ marginBottom: '0.75rem', fontWeight: 700 }}>
                No products match this filter right now.
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setActiveTab('all')}
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/shop" className="btn btn-secondary">
              Browse Full Catalogue ({activeProducts.length} items)
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Delivery Areas & Store Contact Info */}
      <section className="home-section" id="delivery" style={{ paddingTop: '1rem' }}>
        <div className="container">
          <div className="info-strip-grid">
            <div className="store-info-card">
              <span className="badge badge-leaf" style={{ marginBottom: '0.6rem' }}>
                Store &amp; Pickup
              </span>
              <h2 style={{ fontSize: '22px', marginBottom: '0.35rem' }}>
                Visit or Message Us
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--on-surface-variant)', margin: 0 }}>
                Stock quantities come from ERP snapshots — our team confirms every order
                before packing.
              </p>

              <div className="store-info-list">
                <div className="store-info-row">
                  <MapPin size={17} aria-hidden="true" />
                  <span>{storeSettings.address}</span>
                </div>
                <div className="store-info-row">
                  <Clock size={17} aria-hidden="true" />
                  <span>{storeSettings.deliveryTimings}</span>
                </div>
                <div className="store-info-row">
                  <Phone size={17} aria-hidden="true" />
                  <a
                    href={`tel:+${storeSettings.whatsappNumber.replace(/[^0-9]/g, '')}`}
                    style={{ fontWeight: 700, color: 'var(--on-surface)' }}
                  >
                    {storeSettings.phone}
                  </a>
                </div>
                <div className="store-info-row">
                  <MessageCircle size={17} aria-hidden="true" />
                  <a
                    href={`https://wa.me/${storeSettings.whatsappNumber.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontWeight: 700, color: 'var(--primary)' }}
                  >
                    Chat on WhatsApp ({storeSettings.phone})
                  </a>
                </div>
              </div>
            </div>

            <div className="delivery-table-wrap">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '0.75rem',
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                }}
              >
                <h3 style={{ fontSize: '18px', margin: 0 }}>Neighbourhood Delivery Zones</h3>
                <span className="badge badge-wheat">COD &amp; UPI Accepted</span>
              </div>

              <table className="delivery-table">
                <thead>
                  <tr>
                    <th>Area</th>
                    <th>Est. Window</th>
                    <th>Min. Order</th>
                    <th>Charge</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveryAreas
                    .filter((a) => a.active)
                    .map((area) => (
                      <tr key={area.id}>
                        <td>
                          <strong>{area.name}</strong>
                        </td>
                        <td style={{ color: 'var(--on-surface-variant)', fontSize: '13px' }}>
                          {area.estimatedWindow}
                        </td>
                        <td className="tabular-nums">
                          {area.minimumOrderPaise === 0
                            ? 'None'
                            : formatRupees(area.minimumOrderPaise)}
                        </td>
                        <td className="tabular-nums">
                          {area.deliveryChargePaise === 0
                            ? 'Free'
                            : formatRupees(area.deliveryChargePaise)}
                          {area.freeDeliveryAbovePaise !== null && (
                            <div style={{ fontSize: '11px', color: 'var(--primary)' }}>
                              Free above {formatRupees(area.freeDeliveryAbovePaise)}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Embedded Google Map for Store Location */}
          <div className="store-map-card" id="location">
            <div className="store-map-card__header">
              <div>
                <h3 style={{ fontSize: '16px', margin: 0 }}>Find Samarth Bhandar</h3>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--on-surface-variant)' }}>
                  Update your exact shop pin in Admin Settings anytime.
                </p>
              </div>
              <a
                href={
                  storeSettings.mapLink ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    storeSettings.storeName,
                  )}`
                }
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <MapPin size={14} aria-hidden="true" />
                Open in Google Maps
              </a>
            </div>
            <iframe
              className="store-map-frame"
              title="Samarth Bhandar Store Location Map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                storeSettings.mapLink || 'Samarth Bhandar Mumbai Maharashtra',
              )}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
            />
          </div>
        </div>
      </section>
    </>
  );
};
