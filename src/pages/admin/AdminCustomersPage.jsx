import { useState, useEffect } from 'react';
import { getAdminCustomers, approveUser, deleteUser, addAdminUser, getAdminCustomerCards } from '../../services/api';
import AdminSidebar from './AdminSidebar';
import styles from './AdminLayout.module.css';

function StatusBadge({ status }) {
  const cls = { ACTIVE: styles.badgeActive, PENDING: styles.badgePending }[status] || styles.badgeInactive;
  return <span className={`${styles.badge} ${cls}`}>{status}</span>;
}

function CardStatusBadge({ status }) {
  const cls = { ACTIVE: styles.badgeActive, BLOCKED: styles.badgeBlocked, INACTIVE: styles.badgeInactive }[status] || styles.badgeInactive;
  return <span className={`${styles.badge} ${cls}`}>{status}</span>;
}

export default function AdminCustomersPage({ admin, onAdminLogout }) {
  const [customers,    setCustomers]    = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [search,       setSearch]       = useState('');
  const [showModal,    setShowModal]    = useState(false);
  const [form,         setForm]         = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [formError,    setFormError]    = useState('');
  const [formBusy,     setFormBusy]     = useState(false);
  const [expanded,     setExpanded]     = useState(null);     // expanded customerId
  const [expandCards,  setExpandCards]  = useState({});       // { customerId: cards[] }
  const [expandLoading,setExpandLoading]= useState(null);

  function load() {
    setLoading(true);
    setError('');
    getAdminCustomers()
      .then(res => setCustomers(res.customers || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function toggleExpand(customerId) {
    if (expanded === customerId) { setExpanded(null); return; }
    setExpanded(customerId);
    if (!expandCards[customerId]) {
      setExpandLoading(customerId);
      try {
        const res = await getAdminCustomerCards(customerId);
        setExpandCards(prev => ({ ...prev, [customerId]: res.cards || [] }));
      } catch { /* ignore */ }
      finally { setExpandLoading(null); }
    }
  }

  async function handleApprove(customerId) {
    try { await approveUser(customerId); load(); } catch (err) { setError(err.message); }
  }

  async function handleDelete(customerId) {
    if (!window.confirm('Delete this customer? This is irreversible.')) return;
    try { await deleteUser(customerId); load(); setExpanded(null); }
    catch (err) { setError(err.message); }
  }

  async function handleAddSubmit(e) {
    e.preventDefault();
    setFormError('');
    setFormBusy(true);
    try {
      await addAdminUser(form.firstName, form.lastName, form.email, form.password);
      setShowModal(false);
      setForm({ firstName: '', lastName: '', email: '', password: '' });
      load();
    } catch (err) { setFormError(err.message); }
    finally { setFormBusy(false); }
  }

  const filtered = customers.filter(c =>
    `${c.firstName} ${c.lastName} ${c.customerId} ${c.email || ''}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.shell}>
      <AdminSidebar admin={admin} onAdminLogout={onAdminLogout}/>

      <main className={styles.main}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Customers</h1>
          <p className={styles.pageSubtitle}>Manage customer accounts — click a row to see their cards</p>
        </div>

        {error && <div className={styles.errorBanner}>{error}</div>}

        <div className={styles.tableCard}>
          <div className={styles.tableToolbar}>
            <input className={styles.searchInput} placeholder="Search by name, ID or email…"
              value={search} onChange={e => setSearch(e.target.value)}/>
            <button className={styles.addBtn} onClick={() => setShowModal(true)}>+ Add Customer</button>
          </div>

          {loading ? <div className={styles.loading}>Loading customers…</div>
          : filtered.length === 0 ? <div className={styles.empty}>No customers found.</div>
          : (
            <table>
              <thead>
                <tr><th>ID</th><th>Name</th><th>Status</th><th>Cards</th><th>Created</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <>
                    <tr key={c.customerId} style={{ cursor: 'pointer' }} onClick={() => toggleExpand(c.customerId)}>
                      <td className={styles.mono}>{c.customerId}</td>
                      <td>{c.firstName} {c.lastName}</td>
                      <td><StatusBadge status={c.status}/></td>
                      <td>{c.totalCards}</td>
                      <td>{c.createdDate ? c.createdDate.slice(0,10) : '—'}</td>
                      <td onClick={e => e.stopPropagation()}>
                        <div className={styles.actionBtns}>
                          {c.status === 'PENDING' && (
                            <button className={styles.approveBtn} onClick={() => handleApprove(c.customerId)}>Approve</button>
                          )}
                          <button className={styles.deleteBtn} onClick={() => handleDelete(c.customerId)}>Delete</button>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded cards row */}
                    {expanded === c.customerId && (
                      <tr key={`${c.customerId}-cards`}>
                        <td colSpan={6} style={{ background: '#f9fafb', padding: '12px 20px' }}>
                          {expandLoading === c.customerId ? (
                            <span style={{ fontSize: 13, color: '#9ca3af' }}>Loading cards…</span>
                          ) : (expandCards[c.customerId] || []).length === 0 ? (
                            <span style={{ fontSize: 13, color: '#9ca3af' }}>No cards for this customer.</span>
                          ) : (
                            <table style={{ width: '100%', fontSize: 12 }}>
                              <thead>
                                <tr>
                                  <th style={{ textAlign:'left', padding:'4px 8px', color:'#9ca3af' }}>Card ID</th>
                                  <th style={{ textAlign:'left', padding:'4px 8px', color:'#9ca3af' }}>PAN</th>
                                  <th style={{ textAlign:'left', padding:'4px 8px', color:'#9ca3af' }}>Type</th>
                                  <th style={{ textAlign:'left', padding:'4px 8px', color:'#9ca3af' }}>Status</th>
                                  <th style={{ textAlign:'left', padding:'4px 8px', color:'#9ca3af' }}>Balance</th>
                                  <th style={{ textAlign:'left', padding:'4px 8px', color:'#9ca3af' }}>Expiry</th>
                                </tr>
                              </thead>
                              <tbody>
                                {(expandCards[c.customerId] || []).map(card => (
                                  <tr key={card.cardId}>
                                    <td style={{ padding:'4px 8px', fontFamily:'monospace' }}>{card.cardId}</td>
                                    <td style={{ padding:'4px 8px', fontFamily:'monospace' }}>{card.maskedPan}</td>
                                    <td style={{ padding:'4px 8px' }}>{card.cardType}</td>
                                    <td style={{ padding:'4px 8px' }}><CardStatusBadge status={card.status}/></td>
                                    <td style={{ padding:'4px 8px', fontWeight:600 }}>{card.balance} {card.currency}</td>
                                    <td style={{ padding:'4px 8px' }}>{card.expiryDate}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>Add Customer</div>
            <form onSubmit={handleAddSubmit}>
              {['firstName','lastName','email','password'].map(field => (
                <div key={field} className={styles.modalField}>
                  <label className={styles.modalLabel}>{field.charAt(0).toUpperCase()+field.slice(1)}</label>
                  <input className={styles.modalInput}
                    type={field==='password'?'password':field==='email'?'email':'text'}
                    value={form[field]} onChange={e => setForm(f => ({...f,[field]:e.target.value}))} required/>
                </div>
              ))}
              {formError && <div className={styles.modalError}>{formError}</div>}
              <div className={styles.modalBtns}>
                <button type="button" className={styles.modalCancel} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className={styles.modalSubmit} disabled={formBusy}>{formBusy?'Adding…':'Add Customer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
