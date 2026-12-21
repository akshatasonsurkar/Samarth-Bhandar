import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/catalogue/ProductCard';
import { ProductDetailModal } from '../components/catalogue/ProductDetailModal';
import type { Product } from '@shared/schemas';

export const ShopPage: React.FC = () => {
  const { products, categories, isInventoryStale, lastImportedAt } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSource = searchParams.get('source') ?? 'ALL';
  const initialCat = searchParams.get('category') ?? 'all';
  const initialQuery = searchParams.get('q') ?? '';
  const initialSort = (searchParams.get('sort') as 'featured' | 'price-asc' | 'price-desc' | 'savings') || 'featured';

  const [sourceFilter, setSourceFilter] = useState<string>(initialSource);
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCat);
  const [availabilityFilter, setAvailabilityFilter] = useState<'ALL' | 'AVAILABLE'>('ALL');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'savings'>(initialSort);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    setSourceFilter(searchParams.get('source') ?? 'ALL');
    setCategoryFilter(searchParams.get('category') ?? 'all');
    setSearchQuery(searchParams.get('q') ?? '');
    const s = searchParams.get('sort');
    if (s === 'featured' || s === 'price-asc' || s === 'price-desc' || s === 'savings') {
      setSortBy(s);
    } else {
      setSortBy('featured');
    }
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products
      .filter((p) => p.active)
      .filter((p) => (sourceFilter === 'ALL' ? true : p.source === sourceFilter))
      .filter((p) => (categoryFilter === 'all' ? true : p.categoryId === categoryFilter))
      .filter((p) =>
        availabilityFilter === 'AVAILABLE' ? p.availability !== 'OUT_OF_STOCK' : true,
      )
      .filter((p) =>
        q
          ? p.name.toLowerCase().includes(q) ||
            (p.companyName ?? '').toLowerCase().includes(q) ||
            (p.description ?? '').toLowerCase().includes(q) ||
            (p.sku ?? '').toLowerCase().includes(q)
          : true,
      );

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.sellingPrice - b.sellingPrice;
      if (sortBy === 'price-desc') return b.sellingPrice - a.sellingPrice;
      if (sortBy === 'savings') {
        const savA = Math.max(0, a.mrp - a.sellingPrice);
        const savB = Math.max(0, b.mrp - b.sellingPrice);
        return savB - savA;
      }
      if (a.source !== b.source) return a.source === 'LOCAL' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [products, sourceFilter, categoryFilter, availabilityFilter, sortBy, searchQuery]);

  const handleSourceChange = (val: string) => {
    setSourceFilter(val);
    const next = new URLSearchParams(searchParams);
    if (val === 'ALL') {
      next.delete('source');
    } else {
      next.set('source', val);
    }
    setSearchParams(next, { replace: true });
  };

  const handleCategoryChange = (val: string) => {
    setCategoryFilter(val);
    const next = new URLSearchParams(searchParams);
    if (val === 'all') {
      next.delete('category');
    } else {
      next.set('category', val);
    }
    setSearchParams(next, { replace: true });
  };

  const handleSortChange = (val: 'featured' | 'price-asc' | 'price-desc' | 'savings') => {
    setSortBy(val);
    const next = new URLSearchParams(searchParams);
    if (val === 'featured') {
      next.delete('sort');
    } else {
      next.set('sort', val);
    }
    setSearchParams(next, { replace: true });
  };

  return (
    <section className="section-block">
      <div className="container">
        <div className="section-head">
          <div>
            <h1>Samarth Bhandar Grocery Catalogue</h1>
            <p>
              Browse branded ERP-imported stock and homemade local products. All prices are in INR
              (₹) with transparent savings.
            </p>
          </div>
          <span className="badge badge-neutral tabular-nums">
            Showing {filteredProducts.length} items
          </span>
        </div>

        {isInventoryStale && (
          <div
            className="paper-panel"
            role="status"
            style={{
              padding: '0.85rem 1rem',
              marginBottom: '1.25rem',
              background: 'var(--butter-wash)',
              borderColor: 'var(--warm-wheat)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              fontSize: '0.88rem',
            }}
          >
            <AlertTriangle size={18} color="var(--cinnamon)" aria-hidden="true" />
            <span>
              Inventory quantities reflect the last Excel snapshot (
              {lastImportedAt ? new Date(lastImportedAt).toLocaleString('en-IN') : 'Sample Data'}
              ) and are not live ERP counts. Staff confirm availability before packing.
            </span>
          </div>
        )}

        <div
          className="paper-panel"
          style={{
            padding: '1rem 1.15rem',
            marginBottom: '1.5rem',
            display: 'grid',
            gap: '0.9rem',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: '0.75rem',
            }}
          >
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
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
                style={{ paddingLeft: '2.25rem' }}
                placeholder="Search item, brand or SKU..."
                aria-label="Search catalogue"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="field-select"
              aria-label="Filter by product source"
              value={sourceFilter}
              onChange={(e) => handleSourceChange(e.target.value)}
            >
              <option value="ALL">All Products (Branded + Local)</option>
              <option value="LOCAL">Homemade &amp; Local Only</option>
              <option value="ERP_EXCEL">Branded / ERP Stock Only</option>
            </select>

            <select
              className="field-select"
              aria-label="Filter by availability"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value as 'ALL' | 'AVAILABLE')}
            >
              <option value="ALL">All Availability</option>
              <option value="AVAILABLE">In Stock / Limited Only</option>
            </select>

            <select
              className="field-select"
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) =>
                handleSortChange(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'savings')
              }
            >
              <option value="featured">Sort: Local First &amp; Name</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="savings">Biggest Savings vs MRP</option>
            </select>
          </div>

          <div className="category-pill-row" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className="category-pill"
              aria-pressed={categoryFilter === 'all'}
              onClick={() => handleCategoryChange('all')}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="category-pill"
                aria-pressed={categoryFilter === cat.id}
                onClick={() => handleCategoryChange(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="paper-panel-dashed" style={{ padding: '2.5rem 1rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>
              No groceries match your current filters
            </h2>
            <p style={{ color: 'var(--cocoa-muted)', marginBottom: '1rem' }}>
              Try clearing your search term or switching back to All Categories.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
                setSourceFilter('ALL');
                setAvailabilityFilter('ALL');
                setSortBy('featured');
                setSearchParams({}, { replace: true });
              }}
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                featuredVariant={product.source === 'LOCAL'}
                onInspect={setInspectedProduct}
              />
            ))}
          </div>
        )}
      </div>

      <ProductDetailModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
      />
    </section>
  );
};
