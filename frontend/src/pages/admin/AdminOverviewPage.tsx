import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Camera, CheckCircle2, FileSpreadsheet, Package } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const AdminOverviewPage: React.FC = () => {
  const {
    products,
    orders,
    importHistory,
    lastImportedAt,
    isInventoryStale,
    storeSettings,
  } = useStore();

  const erpCount = products.filter((p) => p.source === 'ERP_EXCEL').length;
  const localCount = products.filter((p) => p.source === 'LOCAL').length;
  const placeholderPhotoCount = products.filter((p) => p.isImagePlaceholder || !p.imageUrl).length;
  const pendingUpiCount = orders.filter((o) => o.paymentStatus === 'VERIFICATION_PENDING').length;
  const awaitingConfirmCount = orders.filter(
    (o) => o.orderStatus === 'AWAITING_STORE_CONFIRMATION',
  ).length;

  return (
    <div style={{ display: 'grid', gap: '1.35rem' }}>
      <div>
        <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>Store Operations Overview</h1>
        <p style={{ color: 'var(--cocoa-muted)', margin: 0 }}>
          Monitor Excel inventory freshness, placeholder photos, and incoming customer orders.
        </p>
      </div>

      {isInventoryStale ? (
        <div
          className="paper-panel"
          role="alert"
          style={{
            padding: '1rem 1.15rem',
            background: 'var(--soft-apricot-wash)',
            borderColor: 'var(--cinnamon)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <AlertTriangle size={20} color="var(--cinnamon)" aria-hidden="true" />
            <div>
              <strong>Stale Inventory Snapshot Warning</strong>
              <div style={{ fontSize: '0.85rem' }}>
                Last inventory update:{' '}
                {lastImportedAt ? new Date(lastImportedAt).toLocaleString('en-IN') : 'Never'} (older
                than {storeSettings.freshnessThresholdHours} hours). Export a fresh file from Logic ERP.
              </div>
            </div>
          </div>
          <Link to="/admin/import" className="btn btn-primary btn-sm">
            Import Fresh Excel / CSV
          </Link>
        </div>
      ) : (
        <div
          className="paper-panel"
          style={{
            padding: '0.9rem 1.15rem',
            background: 'var(--muted-leaf-soft)',
            borderColor: 'var(--muted-leaf)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
          }}
        >
          <CheckCircle2 size={18} color="var(--forest-olive-deep)" aria-hidden="true" />
          <span>
            <strong>Last inventory update:</strong>{' '}
            {lastImportedAt ? new Date(lastImportedAt).toLocaleString('en-IN') : 'Just now'}
          </span>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="paper-panel" style={{ padding: '1.1rem' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--cocoa-muted)' }}>ERP Imported SKUs</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700 }} className="tabular-nums">
            {erpCount}
          </div>
          <Link to="/admin/import" style={{ fontSize: '0.84rem' }}>
            Run Excel/CSV Import →
          </Link>
        </div>

        <div className="paper-panel" style={{ padding: '1.1rem' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--cocoa-muted)' }}>Homemade &amp; Local Items</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700 }} className="tabular-nums">
            {localCount}
          </div>
          <Link to="/admin/products" style={{ fontSize: '0.84rem' }}>
            Manage Local Products →
          </Link>
        </div>

        <div className="paper-panel" style={{ padding: '1.1rem' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--cocoa-muted)' }}>Orders Awaiting Confirmation</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700 }} className="tabular-nums">
            {awaitingConfirmCount}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--cinnamon)' }}>
            {pendingUpiCount} UPI screenshot(s) pending check
          </div>
        </div>

        <div className="paper-panel" style={{ padding: '1.1rem' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--cocoa-muted)' }}>Placeholder Photos</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700 }} className="tabular-nums">
            {placeholderPhotoCount}
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--cocoa-muted)' }}>
            <Camera size={13} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
            Replace with real photos
          </span>
        </div>
      </div>

      <div className="paper-panel" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h2 style={{ fontSize: '1.18rem', margin: 0 }}>Recent Import History</h2>
          <Link to="/admin/import" className="btn btn-secondary btn-sm">
            <FileSpreadsheet size={15} aria-hidden="true" />
            New Import
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid var(--cocoa-line-strong)' }}>
                <th style={{ padding: '0.5rem' }}>Batch ID</th>
                <th style={{ padding: '0.5rem' }}>File / Sheet</th>
                <th style={{ padding: '0.5rem' }}>Format</th>
                <th style={{ padding: '0.5rem' }}>New / Updated / Absent</th>
                <th style={{ padding: '0.5rem' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {importHistory.map((batch) => (
                <tr key={batch.batchId} style={{ borderBottom: '1px dashed var(--cocoa-line)' }}>
                  <td style={{ padding: '0.55rem 0.5rem' }} className="tabular-nums">
                    <strong>{batch.batchId}</strong>
                  </td>
                  <td style={{ padding: '0.55rem 0.5rem' }}>
                    {batch.fileName} ({batch.sheetName})
                  </td>
                  <td style={{ padding: '0.55rem 0.5rem' }}>
                    <span className="badge badge-wheat">{batch.sourceType}</span>
                  </td>
                  <td style={{ padding: '0.55rem 0.5rem' }} className="tabular-nums">
                    +{batch.newCount} new · {batch.updatedCount} updated · {batch.absentCount} absent
                  </td>
                  <td style={{ padding: '0.55rem 0.5rem' }}>
                    {new Date(batch.importedAt).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {storeSettings.isPlaceholderConfig && (
        <div className="paper-panel-dashed" style={{ padding: '1rem 1.15rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Package size={18} aria-hidden="true" />
            <span>
              <strong>Owner Setup Reminder:</strong> Address, WhatsApp number, UPI ID, and offers are
              still using placeholder text.
            </span>
          </div>
          <Link to="/admin/settings" className="btn btn-secondary btn-sm">
            Update Store Settings
          </Link>
        </div>
      )}
    </div>
  );
};
