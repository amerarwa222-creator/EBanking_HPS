import { useState, useEffect } from 'react';
import { getAdminCards, adminCardAction } from '../../services/api';
import AdminSidebar from './AdminSidebar';
import styles from './AdminLayout.module.css';

function StatusBadge({ status }) {
  const cls = { ACTIVE: styles.badgeActive, BLOCKED: styles.badgeBlocked, INACTIVE: styles.badgeInactive }[status] || styles.badgeInactive;
  return <span className={`${styles.badge} ${cls}`}>{status}</span>;
}

export default function AdminCardsPage({ admin, onAdminLogout }) {
  const [cards,       setCards]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [filter,      setFilter]      = useState('ALL');
  const [actionBusy,  setActionBusy]  = useState(null); // cardId being acted on

  function load() {
    setLoading(true);
    setError('');
    getAdminCards()
      .then(res => setCards(res.cards || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleAction(cardId, action) {
    setActionBusy(cardId);
    try {
      await adminCardAction(cardId, action);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionBusy(null);
    }
  }

  const filtered = filter === 'ALL' ? cards : cards.filter(c => c.status === filter);

  return (
    <div className={styles.shell}>
      <AdminSidebar admin={admin} onAdminLogout={onAdminLogout}/>

      <main className={styles.main}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Cards</h1>
          <p className={styles.pageSubtitle}>All cards in the system ({cards.length} total)</p>
        </div>

        {error && <div className={styles.errorBanner}>{error}</div>}

        <div className={styles.tableCard}>
          <div className={styles.tableToolbar}>
            <select className={styles.filterSelect} value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="BLOCKED">Blocked</option>
            </select>
            <span style={{ fontSize: 13, color: '#9ca3af' }}>{filtered.length} card{filtered.length !== 1 ? 's' : ''}</span>
          </div>

          {loading ? <div className={styles.loading}>Loading cards…</div>
          : filtered.length === 0 ? <div className={styles.empty}>No cards found.</div>
          : (
            <table>
              <thead>
                <tr>
                  <th>Card ID</th>
                  <th>Masked PAN</th>
                  <th>Type</th>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Customer</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.cardId}>
                    <td className={styles.mono}>{c.cardId}</td>
                    <td className={styles.mono}>{c.maskedPan}</td>
                    <td>{c.cardType}</td>
                    <td>{(c.cardProduct || '').replace(/_/g,' ')}</td>
                    <td><StatusBadge status={c.status}/></td>
                    <td>
                      <span className={styles.mono}>{c.customerId}</span>
                      {c.customerName && <span style={{ color:'#6b7280', marginLeft:6, fontSize:12 }}>{c.customerName}</span>}
                    </td>
                    <td>
                      <div className={styles.actionBtns}>
                        {c.status !== 'BLOCKED' ? (
                          <button
                            className={styles.deleteBtn}
                            disabled={actionBusy === c.cardId}
                            onClick={() => handleAction(c.cardId, 'BLOCK')}
                          >
                            {actionBusy === c.cardId ? '…' : 'Block'}
                          </button>
                        ) : (
                          <button
                            className={styles.approveBtn}
                            disabled={actionBusy === c.cardId}
                            onClick={() => handleAction(c.cardId, 'UNBLOCK')}
                          >
                            {actionBusy === c.cardId ? '…' : 'Unblock'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
