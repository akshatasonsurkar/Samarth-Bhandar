import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Clock,
  MapPin,
  MessageCircle,
  Search,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DadiMascot } from '../components/mascot/DadiMascot';
import {
  BotanicalSprig,
  GroceryBasketIllustration,
  HandUnderline,
  TulsiPlantIllustration,
} from '../components/illustrations/StoreIllustrations';
import { ProductCard } from '../components/catalogue/ProductCard';
import { ProductDetailModal } from '../components/catalogue/ProductDetailModal';
import type { Product } from '@shared/schemas';
import { formatRupees } from '../utils/money';
import storefrontPhoto from '../assets/samarth-storefront.webp';
import './HomePage.css';

export const HomePage: React.FC = () => {
  const {
    products,
    categories,
    offers,
    deliveryAreas,
    storeSettings,
    isInventoryStale,
    cartCount,
    setIsCartOpen,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);

  const featuredLocalProducts = useMemo(
    () => products.filter((p) => p.active && p.source === 'LOCAL').slice(0, 4),
    [products],
  );

  const cataloguePreviewProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => p.active && p.source === 'ERP_EXCEL')
      .filter((p) =>
        selectedCategory === 'all' ? true : p.categoryId === selectedCategory,
      )
      .filter((p) =>
        q
          ? p.name.toLowerCase().includes(q) ||
            (p.companyName ?? '').toLowerCase().includes(q)
          : true,
      )
      .slice(0, 8);
  }, [products, selectedCategory, searchQuery]);

  const primaryOffer = offers.find((o) => o.active && o.isPrimary) ?? offers[0];
  const supportingOffers = offers.filter(
    (o) => o.active && o.id !== primaryOffer?.id,
  );

  const galleryItems = [
    {
      title: 'Storefront & Welcome Counter',
      caption: 'A little look inside our store.',
      placeholderNote: 'Replace with actual store photograph',
    },
    {
      title: 'Grocery & Spice Shelves',
      caption: 'Fresh stock, ready for your home.',
      placeholderNote: 'Replace with actual store photograph',
    },
    {
      title: 'Order Packing Desk',
      caption: 'We pack every order with care.',
      placeholderNote: 'Replace with actual store photograph',
    },
  ];

  return (
    <>
      {/* 1. Header & Homepage Hero */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-card">
            <div>
              <span className="hero-eyebrow">
                <BotanicalSprig size={18} />
                Neighbourhood Supermarket · Below-MRP Everyday Value
              </span>

              <h1 className="hero-title">
                Everyday groceries &amp; homemade goodness from{' '}
                <span style={{ color: 'var(--apple-terracotta-deep)' }}>
                  Samarth Bhandar
                </span>
              </h1>

              <HandUnderline width={210} />

              <p className="hero-subtitle">
                Browse daily branded groceries below MRP alongside carefully
                packed homemade flours, spices, and snacks. Order online for
                neighbourhood delivery or counter pickup.
              </p>

              <div className="hero-cta-row">
                <Link to="/shop" className="btn btn-primary">
                  <ShoppingBag size={18} aria-hidden="true" />
                  Browse Full Catalogue
                </Link>

                <a href="#delivery" className="btn btn-secondary">
                  Delivery Areas &amp; Timings
                </a>

                {cartCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-olive"
                    onClick={() => setIsCartOpen(true)}
                  >
                    View Basket ({cartCount})
                  </button>
                )}
              </div>

              <p
                style={{
                  marginTop: '1rem',
                  marginBottom: 0,
                  fontSize: '0.82rem',
                  color: 'var(--cocoa-muted)',
                }}
              >
                {isInventoryStale
                  ? 'Note: Sample / older inventory snapshot shown. Store staff confirm final stock before packing.'
                  : 'Stock levels reflect our latest Excel inventory import and are verified before dispatch.'}
              </p>
            </div>

            {/* HERO IMAGE AND DADI WELCOME */}
            <div className="hero-visual-stage">
              <div className="hero-mascot-welcome">
                <DadiMascot
                  pose="welcome"
                  size={85}
                  title="Samarth Bhandar's Cook Dadi"
                  description="Dadi welcoming customers in her teal saree."
                />

                <div className="welcome-bubble">
                  <strong>Namaste! 🙏</strong>
                  <p>Welcome to Samarth Bhandar!</p>
                  <span>Aapka swagat hai! Happy shopping!</span>
                </div>
              </div>

              <img
                src="/images/public/Samarth_grocery.png"
                alt="Samarth Bhandar grocery products"
                className="hero-grocery-image"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Store Benefits */}
      <section className="benefits-section" aria-label="Store benefits">
        <div className="container">
          <div className="benefits-grid">
            <article className="benefit-item">
              <h2>Below-MRP Value</h2>
              <p>
                Clear MRP, selling price, and genuine savings shown honestly
                on every item.
              </p>
            </article>

            <article className="benefit-item">
              <h2>Neighbourhood Delivery</h2>
              <p>
                Configurable local delivery slots or quick self-pickup from
                the shop counter.
              </p>
            </article>

            <article className="benefit-item">
              <h2>Carefully Packed Orders</h2>
              <p>
                Staff check stock and expiry dates before packing your basket
                at the store.
              </p>
            </article>

            <article className="benefit-item">
              <h2>Local &amp; Homemade Corner</h2>
              <p>
                Fresh stone-ground flours, spice packs, and snacks kept
                separate from ERP stock.
              </p>
            </article>
          </div>
        </div>
      </section>

      <div className="container">
        <hr className="stitched-divider" />
      </div>

      {/* 3. Featured In-House & Local Products */}
      <section className="section-block" id="homemade">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Featured Homemade &amp; Local Products</h2>
              <p>
                Managed independently by the store so local flours, snacks,
                and pantry packs are never overwritten by ERP imports. (Marked
                as sample data until owner confirms.)
              </p>
            </div>

            <Link to="/shop?source=LOCAL" className="btn btn-secondary btn-sm">
              View All Local Items <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="featured-local-layout">
            <aside className="dadi-spotlight-box">
              <div className="dadi-bubble">
                “Garama-garam homemade batches — Dadi checked!”
              </div>

              <DadiMascot
                pose="snack"
                size={168}
                title="Dadi presenting a steaming plate of homemade snacks"
                description="Happy Indian cook Dadi holding a steel plate of laddoos and homemade treats."
              />

              <span className="badge badge-leaf">
                Independent Local Inventory
              </span>

              <p
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--cocoa-muted)',
                  margin: 0,
                }}
              >
                Real photos can be uploaded from the Admin Local Products tab.
              </p>
            </aside>

            <div className="product-grid">
              {featuredLocalProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  featuredVariant
                  onInspect={setInspectedProduct}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Offers & Seasonal Promotions */}
      <section className="section-block" id="offers">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Offers &amp; Seasonal Highlights</h2>
              <p>
                Every offer title, date, and terms field is owner-configurable
                in Admin Settings.
              </p>
            </div>
          </div>

          <div className="offers-layout">
            {primaryOffer && (
              <div className="offer-ticket">
                <DadiMascot
                  pose="offer"
                  size={130}
                  title="Dadi pointing to store offer"
                  description="Dadi holding a paper price tag pointing towards the featured offer."
                />

                <div style={{ flex: '1 1 240px' }}>
                  <span
                    className="badge badge-pumpkin"
                    style={{ marginBottom: '0.55rem' }}
                  >
                    {primaryOffer.badgeText}
                  </span>

                  <h3
                    style={{
                      fontSize: '1.3rem',
                      marginBottom: '0.4rem',
                    }}
                  >
                    {primaryOffer.title}
                  </h3>

                  <p style={{ marginBottom: '0.55rem', fontSize: '0.94rem' }}>
                    {primaryOffer.subtitle}
                  </p>

                  <p
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--cocoa-muted)',
                      marginBottom: '0.85rem',
                    }}
                  >
                    {primaryOffer.termsText}
                  </p>

                  <Link to="/shop" className="btn btn-primary btn-sm">
                    Shop Eligible Groceries
                  </Link>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {supportingOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="paper-panel"
                  style={{
                    padding: '1.1rem 1.2rem',
                    borderColor:
                      offer.paletteAccent === 'golden'
                        ? 'var(--warm-wheat)'
                        : 'var(--cocoa-line-strong)',
                  }}
                >
                  <span
                    className={`badge ${
                      offer.paletteAccent === 'golden'
                        ? 'badge-wheat'
                        : 'badge-blush'
                    }`}
                    style={{ marginBottom: '0.45rem' }}
                  >
                    {offer.badgeText}
                  </span>

                  <h3
                    style={{
                      fontSize: '1.08rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    {offer.title}
                  </h3>

                  <p
                    style={{
                      fontSize: '0.88rem',
                      margin: '0 0 0.35rem',
                    }}
                  >
                    {offer.subtitle}
                  </p>

                  <p
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--cocoa-muted)',
                      margin: 0,
                    }}
                  >
                    {offer.termsText}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <hr className="stitched-divider" />
      </div>

      {/* 5. Regular Grocery Catalogue Preview */}
      <section className="section-block" id="catalogue">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Everyday Grocery Catalogue</h2>
              <p>
                Sample items inspired by Samarth Bhandar’s stock ledger — filter
                by aisle or search by product or brand.
              </p>
            </div>

            <Link to="/shop" className="btn btn-primary btn-sm">
              Open Full Catalogue (
              {products.filter((p) => p.active).length} items)
            </Link>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1rem',
            }}
          >
            <div
              className="category-pill-row"
              role="group"
              aria-label="Quick category filter"
            >
              <button
                type="button"
                className="category-pill"
                aria-pressed={selectedCategory === 'all'}
                onClick={() => setSelectedCategory('all')}
              >
                All Branded Aisles
              </button>

              {categories
                .filter((c) => c.id !== 'homemade-local')
                .map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className="category-pill"
                    aria-pressed={selectedCategory === cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    {cat.name}
                  </button>
                ))}
            </div>

            <div
              style={{
                position: 'relative',
                minWidth: '240px',
                flex: '0 1 300px',
              }}
            >
              <Search
                size={17}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--cocoa-muted)',
                }}
              />

              <input
                type="search"
                className="field-input"
                style={{ paddingLeft: '2.3rem' }}
                placeholder="Search atta, masala, soap..."
                aria-label="Search grocery items"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {cataloguePreviewProducts.length === 0 ? (
            <div
              className="paper-panel-dashed"
              style={{ padding: '2rem', textAlign: 'center' }}
            >
              <p style={{ margin: '0 0 0.75rem', fontWeight: 600 }}>
                No matching items found in this preview filter.
              </p>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {cataloguePreviewProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onInspect={setInspectedProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Cart & Checkout Strip */}
      <section style={{ padding: '1rem 0 2rem' }}>
        <div className="container">
          <div
            className="paper-panel"
            style={{
              padding: '1.35rem 1.5rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              background: '#FFFFFF',
              borderColor: 'var(--cocoa-ink)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <GroceryBasketIllustration size={52} />

              <div>
                <h2
                  style={{
                    fontSize: '1.2rem',
                    marginBottom: '0.2rem',
                  }}
                >
                  Ready to place your grocery order?
                </h2>

                <p
                  style={{
                    margin: 0,
                    fontSize: '0.9rem',
                    color: 'var(--cocoa-muted)',
                  }}
                >
                  Pay via Cash on Delivery or upload a UPI QR screenshot for
                  store verification.
                </p>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsCartOpen(true)}
              >
                Open Basket ({cartCount})
              </button>

              <Link to="/checkout" className="btn btn-primary">
                Go to Checkout
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Delivery Information */}
      <section className="section-block" id="delivery">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>How Neighbourhood Delivery Works</h2>
              <p>
                Simple 3-step ordering. Delivery zones, minimums, and timings
                come from configurable Store Settings.
              </p>
            </div>
          </div>

          <div className="delivery-steps-grid">
            <div className="delivery-step-card">
              <span className="delivery-step-num">1</span>
              <h3 style={{ fontSize: '1.08rem', margin: '0.25rem 0 0' }}>
                Choose Your Items
              </h3>
              <p style={{ fontSize: '0.88rem', margin: 0 }}>
                Add everyday groceries and homemade items to your basket and
                choose your delivery area.
              </p>
            </div>

            <div className="delivery-step-card">
              <span className="delivery-step-num">2</span>
              <h3 style={{ fontSize: '1.08rem', margin: '0.25rem 0 0' }}>
                Store Confirms &amp; Packs
              </h3>
              <p style={{ fontSize: '0.88rem', margin: 0 }}>
                Because inventory comes from ERP exports, staff verify stock
                &amp; pack your bag carefully.
              </p>
            </div>

            <div className="delivery-step-card">
              <span className="delivery-step-num">3</span>
              <h3 style={{ fontSize: '1.08rem', margin: '0.25rem 0 0' }}>
                Delivered or Counter Pickup
              </h3>
              <p style={{ fontSize: '0.88rem', margin: 0 }}>
                Receive at your doorstep in the scheduled slot or collect
                directly from the shop counter.
              </p>
            </div>
          </div>

          <div
            className="paper-panel"
            style={{
              padding: '1.35rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1.25rem',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <DadiMascot
                pose="delivery"
                size={125}
                title="Dadi with a packed grocery bag"
                description="Dadi waving cheerfully beside a packed cloth shopping bag."
              />

              <div>
                <span
                  className="badge badge-leaf"
                  style={{ marginBottom: '0.4rem' }}
                >
                  Configurable Delivery Rules
                </span>

                <h3
                  style={{
                    fontSize: '1.12rem',
                    marginBottom: '0.25rem',
                  }}
                >
                  Timings: {storeSettings.deliveryTimings}
                </h3>

                <p
                  style={{
                    margin: 0,
                    fontSize: '0.85rem',
                    color: 'var(--cocoa-muted)',
                  }}
                >
                  {storeSettings.loyaltyTerms}
                </p>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '0.86rem',
                  textAlign: 'left',
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: '1.5px solid var(--cocoa-line-strong)',
                    }}
                  >
                    <th style={{ padding: '0.45rem 0.5rem' }}>Area</th>
                    <th style={{ padding: '0.45rem 0.5rem' }}>Min. Order</th>
                    <th style={{ padding: '0.45rem 0.5rem' }}>Charge</th>
                  </tr>
                </thead>

                <tbody>
                  {deliveryAreas
                    .filter((a) => a.active)
                    .map((area) => (
                      <tr
                        key={area.id}
                        style={{
                          borderBottom: '1px dashed var(--cocoa-line)',
                        }}
                      >
                        <td style={{ padding: '0.5rem' }}>
                          <strong>{area.name}</strong>

                          <div
                            style={{
                              fontSize: '0.76rem',
                              color: 'var(--cocoa-muted)',
                            }}
                          >
                            {area.estimatedWindow}
                          </div>
                        </td>

                        <td
                          style={{ padding: '0.5rem' }}
                          className="tabular-nums"
                        >
                          {area.minimumOrderPaise === 0
                            ? 'No minimum'
                            : formatRupees(area.minimumOrderPaise)}
                        </td>

                        <td
                          style={{ padding: '0.5rem' }}
                          className="tabular-nums"
                        >
                          {area.deliveryChargePaise === 0
                            ? 'Free'
                            : formatRupees(area.deliveryChargePaise)}

                          {area.freeDeliveryAbovePaise !== null && (
                            <div
                              style={{
                                fontSize: '0.75rem',
                                color: 'var(--forest-olive-deep)',
                              }}
                            >
                              Free above{' '}
                              {formatRupees(area.freeDeliveryAbovePaise)}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <hr className="stitched-divider" />
      </div>

      {/* 8. About, Contact & Store Gallery */}
      <section className="section-block" id="about">
        <div className="container">
          <div
            className="paper-panel"
            style={{
              padding: '1.6rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1.5rem',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <DadiMascot
                pose="welcome"
                size={140}
                title="Dadi welcoming customers to Samarth Bhandar"
                description="Dadi welcoming shoppers with folded hands."
              />

              <TulsiPlantIllustration size={52} />
            </div>

            <div>
              <span
                className="badge badge-wheat"
                style={{ marginBottom: '0.5rem' }}
              >
                About Samarth Bhandar
              </span>

              <h2
                style={{
                  fontSize: '1.45rem',
                  marginBottom: '0.45rem',
                }}
              >
                A Neighbourhood Shop Built on Everyday Trust
              </h2>

              <p
                style={{
                  fontSize: '0.93rem',
                  color: 'var(--cocoa-brown)',
                  marginBottom: '0.85rem',
                }}
              >
                {storeSettings.description}
              </p>

              <div
                style={{
                  display: 'grid',
                  gap: '0.45rem',
                  fontSize: '0.88rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <MapPin size={16} aria-hidden="true" />
                  <span>{storeSettings.address}</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <Clock size={16} aria-hidden="true" />
                  <span>{storeSettings.openingHours}</span>
                </div>
              </div>

              <div
                style={{
                  marginTop: '1rem',
                  display: 'flex',
                  gap: '0.65rem',
                  flexWrap: 'wrap',
                }}
              >
                <a
                  href={`https://wa.me/${storeSettings.whatsappNumber.replace(
                    /[^0-9]/g,
                    '',
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-olive btn-sm"
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  Message on WhatsApp
                </a>

                <Link
                  to="/admin/settings"
                  className="btn btn-secondary btn-sm"
                >
                  Edit Placeholder Details in Admin
                </Link>
              </div>
            </div>
          </div>

          <div className="gallery-grid">
            <figure
              className="gallery-placeholder-card store-photo-card"
              style={{ margin: 0 }}
            >
              <img
                src={storefrontPhoto}
                alt="Samarth Bhandar supermarket storefront and signboard"
                className="storefront-gallery-image"
                loading="lazy"
              />

              <figcaption
                style={{
                  padding: '0.75rem 1rem',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                }}
              >
                Our store — visit us at Samarth Bhandar.
              </figcaption>
            </figure>

            {galleryItems.slice(1).map((item) => (
              <figure
                key={item.title}
                className="gallery-placeholder-card"
                style={{ margin: 0 }}
              >
                <div className="gallery-placeholder-frame">
                  <Camera
                    size={28}
                    color="var(--cocoa-muted)"
                    aria-hidden="true"
                  />

                  <strong
                    style={{
                      fontSize: '0.88rem',
                      color: 'var(--cocoa-ink)',
                    }}
                  >
                    {item.title}
                  </strong>

                  <span className="badge badge-neutral">
                    {item.placeholderNote}
                  </span>
                </div>

                <figcaption
                  style={{
                    padding: '0.75rem 1rem',
                    fontSize: '0.88rem',
                    fontWeight: 500,
                  }}
                >
                  “{item.caption}”
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
      />
    </>
  );
};