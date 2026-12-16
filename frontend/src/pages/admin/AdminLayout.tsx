import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ClipboardList,
  FileSpreadsheet,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  RotateCcw,
  Settings,
  Store,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DadiMascot } from '../../components/mascot/DadiMascot';

export const AdminLayout: React.FC = () => {
  const { isAdminSignedIn, setIsAdminSignedIn, resetDemoData } = useStore();

  if (!isAdminSignedIn) {
    return (
      <div className="section-block">
        <div className="container" style={{ maxWidth: '520px' }}>
          <div className="paper-panel" style={{ padding: '2rem', textAlign: 'center' }}>
            <DadiMascot pose="sign" size={88} decorative />
            <h1 style={{ fontSize: '1.5rem', marginTop: '0.75rem', marginBottom: '0.4rem' }}>
              Samarth Bhandar — Staff Admin Preview
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--cocoa-muted)', marginBottom: '1.25rem' }}>
              In production, this route is protected by Firebase Authentication &amp; server-side
              admin role checks. Enter preview mode to test Excel imports, local products, orders,
              and store settings.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setIsAdminSignedIn(true)}
              >
                <Lock size={17} aria-hidden="true" />
                Enter Admin Preview Mode
              </button>
              <Link to="/" className="btn btn-secondary">
                Back to Customer Storefront
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/import', label: 'Excel / CSV Import', icon: FileSpreadsheet },
    { to: '/admin/products', label: 'Products & Local', icon: Package },
    { to: '/admin/orders', label: 'Orders & UPI', icon: ClipboardList },
    { to: '/admin/settings', label: 'Settings & Offers', icon: Settings },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      <header
        style={{
          background: 'var(--warm-ivory)',
          borderBottom: '1.5px solid var(--cocoa-line-strong)',
          padding: '0.85rem 0',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <DadiMascot pose="sign" size={42} decorative />
            <div>
              <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
                Samarth Bhandar Admin
              </strong>
              <div style={{ fontSize: '0.76rem', color: 'var(--cocoa-muted)' }}>
                Frontend Preview State (Not yet connected to Express + Firebase)
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <Link to="/" className="btn btn-secondary btn-sm">
              <Store size={15} aria-hidden="true" />
              View Storefront
            </Link>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={resetDemoData}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Reset Sample Data
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setIsAdminSignedIn(false)}
            >
              <LogOut size={15} aria-hidden="true" />
              Exit Preview
            </button>
          </div>
        </div>

        <nav
          className="container"
          aria-label="Admin sections"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.45rem',
            marginTop: '0.85rem',
            paddingTop: '0.75rem',
            borderTop: '1px dashed var(--cocoa-line)',
          }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                style={({ isActive }) => ({
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.9rem',
                  borderRadius: 'var(--radius-pill)',
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  border: '1.5px solid',
                  borderColor: isActive ? 'var(--apple-terracotta-deep)' : 'var(--cocoa-line)',
                  background: isActive ? 'var(--apple-terracotta)' : 'var(--paper-cream)',
                  color: isActive ? 'var(--text-on-accent)' : 'var(--cocoa-ink)',
                })}
              >
                <Icon size={15} aria-hidden="true" />
                {tab.label}
              </NavLink>
            );
          })}
        </nav>
      </header>

      <main className="container" style={{ paddingTop: '1.75rem', paddingBottom: '3rem' }}>
        <Outlet />
      </main>
    </div>
  );
};
