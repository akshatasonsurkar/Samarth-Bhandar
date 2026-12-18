import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, MessageCircle, ShoppingBag, X, Search, MapPin, UserRound } from 'lucide-react';
import storeLogo from '../../assets/samarth-logo.webp';
import { useStore } from '../../context/StoreContext';
import { formatRupees } from '../../utils/money';
import { CartDrawer } from '../cart/CartDrawer';
import './StoreLayout.css';

export const StoreLayout: React.FC = () => {
  const { cartCount, cartSubtotalPaise, setIsCartOpen, storeSettings, lastImportedAt } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, location.hash]);

  const isNavItemActive = (to: string) => {
    if (to === '/') {
      return location.pathname === '/' && !location.hash;
    }
    if (to.startsWith('/#')) {
      return location.pathname === '/' && location.hash === to.slice(1);
    }
    if (to === '/shop') {
      return location.pathname === '/shop' && !location.search.includes('source=LOCAL');
    }
    if (to === '/shop?source=LOCAL') {
      return location.pathname === '/shop' && location.search.includes('source=LOCAL');
    }
    return location.pathname === to;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop Catalogue' },
    { to: '/shop?source=LOCAL', label: 'Homemade & Local' },
    { to: '/#delivery', label: 'Delivery' },
    { to: '/#about', label: 'About Store' },
  ];

  const snapshotDisplay = lastImportedAt
    ? new Date(lastImportedAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'Not imported yet';

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="site-header__notice">
          Fresh neighbourhood groceries below MRP · Same-day local delivery &amp; counter pickup
        </div>

        <div className="container site-header__bar">
          <Link
            to="/"
            className="site-header__brand"
            aria-label="Samarth Bhandar Home"
            onClick={() => setMobileMenuOpen(false)}
          >
            <img src={storeLogo} alt="Samarth Bhandar official logo" className="brand-logo-image" />
          </Link>

          <div className="header-location" title={storeSettings?.storeAddress || 'Your neighbourhood'}>
            <MapPin size={16} aria-hidden="true" />
            <span>
              <small>Delivering near</small>
              <strong>{storeSettings?.storeAddress || 'Your neighbourhood'}</strong>
            </span>
          </div>

          <form className="header-search" onSubmit={handleSearchSubmit} role="search">
            <Search size={18} aria-hidden="true" />
            <input
              name="search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for groceries, snacks, essentials..."
              aria-label="Search products"
            />
            <button type="submit">Search</button>
          </form>

          <div className="site-header__actions">
            <Link to="/admin" className="header-account" aria-label="Account and store admin"><UserRound size={19} /></Link>
            <button
              type="button"
              className="cart-pill-btn"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open shopping basket with ${cartCount} items`}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span className="cart-pill-btn__count tabular-nums">{cartCount}</span>
              <span className="tabular-nums">{formatRupees(cartSubtotalPaise)}</span>
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <div className="site-nav-bar">
          <nav className="container site-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`site-nav__link${isNavItemActive(item.to) ? ' active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
            <NavLink to="/admin" className="site-nav__link site-nav__link--admin">
              Admin
            </NavLink>
          </nav>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-drawer" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="site-nav__link"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/checkout"
              className="site-nav__link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Checkout
            </Link>
            <Link
              to="/admin"
              className="site-nav__link site-nav__link--admin"
              onClick={() => setMobileMenuOpen(false)}
            >
              Admin Preview
            </Link>
          </nav>
        )}
      </header>

      <main id="main-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="site-footer__grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.8rem' }}>
                <img src={storeLogo} alt="Samarth Bhandar official logo" className="brand-logo-image" />
                <div>
                  <h2 className="site-footer__heading" style={{ marginBottom: '0.2rem', fontSize: '1.25rem' }}>
                    {storeSettings.storeName}
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.86rem', opacity: 0.9 }}>
                    {storeSettings.tagline}
                  </p>
                </div>
              </div>
              <p style={{ fontSize: '0.88rem', opacity: 0.88, maxWidth: '42ch' }}>
                {storeSettings.description}
              </p>
            </div>

            <div>
              <h3 className="site-footer__heading">Store Details (Configurable)</h3>
              <p style={{ fontSize: '0.88rem', marginBottom: '0.45rem' }}>
                <strong>Address:</strong> {storeSettings.address}
              </p>
              <p style={{ fontSize: '0.88rem', marginBottom: '0.45rem' }}>
                <strong>Hours:</strong> {storeSettings.openingHours}
              </p>
              <p style={{ fontSize: '0.88rem', marginBottom: '0.45rem' }}>
                <strong>Phone:</strong> {storeSettings.phone}
              </p>
              <a
                href={`https://wa.me/${storeSettings.whatsappNumber.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm btn-secondary"
                style={{ marginTop: '0.4rem' }}
              >
                <MessageCircle size={16} aria-hidden="true" />
                WhatsApp Store Counter
              </a>
            </div>

            <div>
              <h3 className="site-footer__heading">Quick Links</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.45rem', fontSize: '0.9rem' }}>
                <li><Link to="/shop">Browse Full Catalogue</Link></li>
                <li><Link to="/shop?source=LOCAL">Homemade &amp; Local Products</Link></li>
                <li><Link to="/checkout">Cart &amp; Checkout</Link></li>
                <li><Link to="/admin">Staff / Admin Preview</Link></li>
              </ul>
            </div>
          </div>

          <div className="site-footer__bottom">
            <span>
              © {new Date().getFullYear()} {storeSettings.storeName}. Handmade storefront preview.
            </span>
            <span>
              Payments: Cash on Delivery &amp; Manual UPI QR Verification · Prices in INR (₹)
            </span>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
};
