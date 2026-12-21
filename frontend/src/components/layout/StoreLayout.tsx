import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Menu, MessageCircle, Phone, Search, ShoppingBag, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useStore } from '../../context/StoreContext';
import { CartDrawer } from '../cart/CartDrawer';
import { formatRupees } from '../../utils/money';
import './StoreLayout.css';

interface NavItem {
  to: string;
  label: string;
  match: (pathname: string, searchParams: URLSearchParams) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/',
    label: 'Home',
    match: (pathname) => pathname === '/',
  },
  {
    to: '/shop',
    label: 'Shop',
    match: (pathname, params) =>
      pathname === '/shop' && !params.get('source') && !params.get('category'),
  },
  {
    to: '/shop?source=LOCAL',
    label: 'Homemade',
    match: (pathname, params) => pathname === '/shop' && params.get('source') === 'LOCAL',
  },
  {
    to: '/shop?category=groceries-staples',
    label: 'Staples',
    match: (pathname, params) =>
      pathname === '/shop' && params.get('category') === 'groceries-staples',
  },
  {
    to: '/shop?category=snacks-biscuits',
    label: 'Snacks',
    match: (pathname, params) =>
      pathname === '/shop' && params.get('category') === 'snacks-biscuits',
  },
  {
    to: '/shop?category=household-care',
    label: 'Household',
    match: (pathname, params) =>
      pathname === '/shop' && params.get('category') === 'household-care',
  },
];

export const StoreLayout: React.FC = () => {
  const { products, cartCount, deliveryAreas, storeSettings } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterJoined, setNewsletterJoined] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search],
  );

  const freeDeliveryThreshold =
    deliveryAreas.find((a) => a.freeDeliveryAbovePaise !== null)?.freeDeliveryAbovePaise ?? 75000;

  const isCartPage = location.pathname === '/cart';
  const cleanPhone = storeSettings.whatsappNumber.replace(/[^0-9]/g, '') || '918828439042';
  const displayPhone = storeSettings.phone || '+91 88284 39042';

  // Close menus on route change & scroll smoothly to hash or top
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);

    if (location.hash) {
      const targetId = location.hash.slice(1);
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.search, location.hash]);

  // Autofocus search input when opened
  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const liveSearchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => p.active)
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.companyName ?? '').toLowerCase().includes(q) ||
          (p.sku ?? '').toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [products, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      navigate('/shop');
    } else {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    }
    setSearchOpen(false);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterJoined(true);
      setNewsletterEmail('');
    }
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Utility Bar */}
      <div className="utility-bar">
        <div className="container utility-bar__inner">
          <p style={{ margin: 0 }}>
            Free local delivery on orders over{' '}
            <strong className="tabular-nums" style={{ color: 'var(--primary)' }}>
              {formatRupees(freeDeliveryThreshold)}
            </strong>
          </p>
          <div className="utility-bar__links">
            <Link to="/shop?sort=savings">Weekly Deals</Link>
            <span className="utility-bar__sep">|</span>
            <Link to="/#delivery">Location</Link>
            <span className="utility-bar__sep">|</span>
            <a href={`tel:+${cleanPhone}`}>Call: {displayPhone}</a>
            <span className="utility-bar__sep">|</span>
            <Link to="/admin">Admin</Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="site-header">
        <div className="container site-header__bar">
          <nav aria-label="Primary navigation" className="site-nav">
            {NAV_ITEMS.map((item) => {
              const isActive = item.match(location.pathname, searchParams);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`site-nav__link${isActive ? ' site-nav__link--active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            to="/"
            className="site-header__brand"
            aria-label="Samarth Bhandar Home"
            onClick={() => setMobileMenuOpen(false)}
          >
            <BrandLogo />
          </Link>

          <div className="site-header__actions">
            <button
              type="button"
              className="btn-icon"
              aria-label={searchOpen ? 'Close search bar' : 'Search groceries'}
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((prev) => !prev)}
            >
              {searchOpen ? <X size={18} strokeWidth={2} /> : <Search size={18} strokeWidth={2} />}
            </button>

            <Link
              to="/shop?source=LOCAL"
              className="btn-icon"
              aria-label="Browse homemade and local items"
            >
              <Heart size={18} strokeWidth={2} />
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className={`header-cart-btn${isCartPage ? ' header-cart-btn--active' : ''}`}
            >
              <ShoppingBag size={18} strokeWidth={2} />
              <span className="header-cart-badge" role="status" aria-hidden="true">
                {cartCount}
              </span>
            </Link>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar with Live Results */}
        {searchOpen && (
          <div className="header-search-bar">
            <div className="container">
              <form className="header-search-form" onSubmit={handleSearchSubmit}>
                <div className="header-search-input-wrap">
                  <Search size={16} className="header-search-icon" aria-hidden="true" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    className="header-search-input"
                    placeholder="Search atta, dal, masala, soap, biscuits..."
                    aria-label="Search Samarth Bhandar products"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="header-search-clear"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <button type="submit" className="btn btn-primary btn-sm" style={{ height: 42, padding: '0 18px' }}>
                  Search
                </button>
              </form>

              {searchQuery.trim() && (
                <div className="header-search-results">
                  {liveSearchMatches.length === 0 ? (
                    <div style={{ padding: '12px 14px', fontSize: 13, color: 'var(--on-surface-variant)' }}>
                      No matching items found for “{searchQuery.trim()}”. Press Enter to search the full catalogue.
                    </div>
                  ) : (
                    <>
                      {liveSearchMatches.map((item) => (
                        <Link
                          key={item.id}
                          to={`/product/${item.id}`}
                          className="header-search-item"
                          onClick={() => setSearchOpen(false)}
                        >
                          <div>
                            <div style={{ fontWeight: 700 }}>{item.name}</div>
                            <div className="header-search-item__meta">
                              {[item.companyName, item.unit].filter(Boolean).join(' · ')}
                            </div>
                          </div>
                          <span className="header-search-item__price tabular-nums">
                            {formatRupees(item.sellingPrice)}
                          </span>
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="header-search-item"
                        style={{
                          width: '100%',
                          border: 0,
                          background: 'var(--surface-low)',
                          justifyContent: 'center',
                          fontWeight: 700,
                          color: 'var(--primary)',
                          cursor: 'pointer',
                        }}
                      >
                        View all results for “{searchQuery.trim()}”
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {mobileMenuOpen && (
          <nav className="mobile-drawer" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = item.match(location.pathname, searchParams);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`site-nav__link${isActive ? ' site-nav__link--active' : ''}`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link to="/#delivery" className="site-nav__link">
              Location &amp; Delivery
            </Link>
            <Link to="/cart" className="site-nav__link">
              Shopping Cart ({cartCount})
            </Link>
            <Link to="/checkout" className="site-nav__link">
              Checkout
            </Link>
            <Link to="/admin" className="site-nav__link">
              Admin Preview
            </Link>
          </nav>
        )}
      </header>

      <main id="main-content">
        <Outlet />
      </main>

      {/* Clean 3-Column Footer (Essential Info Only) */}
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="site-footer__col">
            <BrandLogo variant="compact" />
            <p className="site-footer__link" style={{ margin: '4px 0 0', maxWidth: '34ch' }}>
              Neighbourhood grocery store offering everyday staples below MRP and fresh local
              homemade products.
            </p>
            <a href={`tel:+${cleanPhone}`} className="site-footer__link">
              <Phone size={14} aria-hidden="true" />
              {displayPhone}
            </a>
            <a
              href={`https://wa.me/${cleanPhone}`}
              target="_blank"
              rel="noreferrer"
              className="site-footer__link"
            >
              <MessageCircle size={14} aria-hidden="true" />
              WhatsApp Store Counter
            </a>
          </div>

          <div className="site-footer__col">
            <h4 className="site-footer__heading">Quick Links</h4>
            <Link to="/shop" className="site-footer__link">
              Shop All Groceries
            </Link>
            <Link to="/cart" className="site-footer__link">
              Shopping Cart
            </Link>
            <Link to="/checkout" className="site-footer__link">
              Checkout &amp; Payment
            </Link>
            <Link to="/#delivery" className="site-footer__link">
              <MapPin size={14} aria-hidden="true" />
              Store Location &amp; Delivery
            </Link>
            <Link to="/admin" className="site-footer__link">
              Staff / Admin
            </Link>
          </div>

          <div className="site-footer__col">
            <h4 className="site-footer__heading">Weekly Offers</h4>
            <p className="site-footer__link" style={{ margin: 0 }}>
              Get updates on fresh local batches and weekly below-MRP deals.
            </p>
            <form onSubmit={handleJoin} style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                className="field-input"
                style={{ minHeight: '36px', fontSize: '12px', padding: '6px 10px' }}
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                Join
              </button>
            </form>
            {newsletterJoined && (
              <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 700 }}>
                Thanks — noted in preview!
              </span>
            )}
          </div>
        </div>

        <div className="container">
          <div className="site-footer__bottom">
            <span>
              © {new Date().getFullYear()} {storeSettings.storeName}. All prices in INR (₹).
            </span>
            <span>COD &amp; UPI QR Verification · Phone: {displayPhone}</span>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
};
