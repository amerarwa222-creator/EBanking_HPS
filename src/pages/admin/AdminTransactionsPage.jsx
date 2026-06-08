import { useState, useEffect } from 'react';
import { getAdminTransactions } from '../../services/api';
import AdminSidebar from './AdminSidebar';
import styles from './AdminLayout.module.css';

const today        = new Date().toISOString().slice(0, 10);
const DEFAULT_FROM = '2024-01-01';
const PAGE_SIZE    = 20;

export default function AdminTransactionsPage({ admin, onAdminLogout }) {
  const [all,      setAll]      = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [search,   setSearch]   = useState('');
  const [fromDate, setFromDate] = useState(DEFAULT_FROM);
  const [toDate,   setToDate]   = useState(today);
  const [typeFilter,setTypeFilter]= useState('ALL');
  const [page,     setPage]     = useState(1);

  useEffect(() => {
    setLoading(true);
    setError('');
    getAdminTransactions({ limit: 500 })
      .then(res => setAll(res.transactions || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Client-side filtering
  const filtered = all.filter(t => {
    const matchSearch = !search ||
      t.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      t.maskedPan?.includes(search) ||
      t.description?.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'ALL' || t.type === typeFilter;
    const d = String(t.transactionDate).slice(0, 10);
    const matchDate = d >= fromDate && d <= toDate;
    return matchSearch && matchType && matchDate;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged      = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset to page 1 when filters change
  useEffect(() => setPage(1), [search, fromDate, toDate, typeFilter]);

  return (
    <div className={styles.shell}>
      <AdminSidebar admin={admin} onAdminLogout={onAdminLogout}/>

      <main className={styles.main}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Transactions</h1>
          <p className={styles.pageSubtitle}>All transactions platform-wide ({filtered.length} matching)</p>
        </div>

        {error && <div className={styles.errorBanner}>{error}</div>}

        <div className={styles.tableCard}>
          {/* Toolbar */}
          <div className={styles.tableToolbar} style={{ flexWrap: 'wrap', gap: 10 }}>
            <input className={styles.searchInput}
              placeholder="Search customer, card, description…"
              value={search} onChange={e => setSearch(e.target.value)}/>

            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <label style={{ fontSize:12, color:'#9ca3af' }}>From</label>
              <input type="date" className={styles.searchInput} style={{ minWidth: 0, width: 130 }}
                value={fromDate} max={toDate} onChange={e => setFromDate(e.target.value)}/>
              <label style={{ fontSize:12, color:'#9ca3af' }}>To</label>
              <input type="date" className={styles.searchInput} style={{ minWidth: 0, width: 130 }}
                value={toDate} min={fromDate} max={today} onChange={e => setToDate(e.target.value)}/>
            </div>

            <select className={styles.filterSelect} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="ALL">All Types</option>
              <option value="DEBIT">Debit</option>
              <option value="CREDIT">Credit</option>
            </select>

            {(search || fromDate !== DEFAULT_FROM || toDate !== today || typeFilter !== 'ALL') && (
              <button className={styles.filterSelect} style={{ cursor:'pointer', color:'#FF6B00' }}
                onClick={() => { setSearch(''); setFromDate(DEFAULT_FROM); setToDate(today); setTypeFilter('ALL'); }}>
                Reset
              </button>
            )}
          </div>

          {loading ? <div className={styles.loading}>Loading transactions…</div>
          : paged.length === 0 ? <div className={styles.empty}>No transactions found.</div>
          : (
            <>
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Card</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map(t => (
                    <tr key={t.transactionId}>
                      <td>{t.customerName}</td>
                      <td className={styles.mono}>{t.maskedPan}</td>
                      <td style={{ fontWeight: 700 }}>{t.amount} {t.currency}</td>
                      <td>{String(t.transactionDate).slice(0,10)}</td>
                      <td>{t.category}</td>
                      <td>
                        <span className={`${styles.badge} ${t.type==='DEBIT'?styles.badgePending:styles.badgeActive}`}>
                          {t.type}
                        </span>
                      </td>
                      <td style={{ maxWidth: 200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:12, padding:'16px', borderTop:'1px solid #f3f4f6', fontSize:13 }}>
                  <button style={{ border:'1px solid #e5e7eb', borderRadius:6, padding:'5px 12px', cursor:'pointer', background:'none' }}
                    disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
                  <span style={{ color:'#6b7280' }}>Page {page} of {totalPages}</span>
                  <button style={{ border:'1px solid #e5e7eb', borderRadius:6, padding:'5px 12px', cursor:'pointer', background:'none' }}
                    disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
