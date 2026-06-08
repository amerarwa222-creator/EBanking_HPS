import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getCustomerCards, getCardTransactions } from '../services/api';
import { useLanguage } from '../LanguageContext';
import styles from './TransactionsPage.module.css';

const today      = new Date().toISOString().slice(0, 10);
const DEFAULT_FROM = '2024-01-01';
const DEFAULT_TO   = today;

export default function TransactionsPage({ user, onLogout }) {
  const { t }       = useLanguage();
  const navigate    = useNavigate();
  const { pathname } = useLocation();
  const navCls = path => `${styles.navBtn}${pathname === path ? ` ${styles.navBtnActive}` : ''}`;

  const [cards,        setCards]       = useState([]);
  const [selectedCard, setSelectedCard]= useState('');
  const [startDate,    setStartDate]   = useState(DEFAULT_FROM);
  const [endDate,      setEndDate]     = useState(DEFAULT_TO);
  const [data,         setData]        = useState(null);
  const [loading,      setLoading]     = useState(false);
  const [cardsLoading, setCardsLoading]= useState(true);
  const [error,        setError]       = useState('');

  // ── Load the logged-in customer's cards ────────────────────────────────────
  useEffect(() => {
    setCardsLoading(true);
    getCustomerCards(user.customerId)
      .then(res => {
        const list = res.cards || [];
        setCards(list);
        if (list.length > 0) setSelectedCard(list[0].cardNumber);
      })
      .catch(err => setError(err.message))
      .finally(() => setCardsLoading(false));
  }, [user.customerId]);

  // ── Auto-fetch whenever card or either date changes ────────────────────────
  useEffect(() => {
    if (!selectedCard || !startDate || !endDate) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    getCardTransactions(selectedCard, user.customerId, {
      startDate,
      endDate,
      page:     1,
      pageSize: 10,
    })
      .then(res  => { if (!cancelled) setData(res); })
      .catch(err => { if (!cancelled) { setError(err.message); setData(null); } })
      .finally(()  => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [selectedCard, startDate, endDate, user.customerId]);

  // ── Pagination (manual — dates stay the same) ──────────────────────────────
  function goToPage(p) {
    if (!selectedCard) return;
    setLoading(true);
    setError('');
    getCardTransactions(selectedCard, user.customerId, {
      startDate,
      endDate,
      page:     p,
      pageSize: 10,
    })
      .then(res  => setData(res))
      .catch(err => { setError(err.message); setData(null); })
      .finally(()  => setLoading(false));
  }

  function handleReset() {
    setStartDate(DEFAULT_FROM);
    setEndDate(DEFAULT_TO);
  }

  const isDefault = startDate === DEFAULT_FROM && endDate === DEFAULT_TO;
  const txList    = data?.transactions || [];

  return (
    <div className={styles.page}>

      {/* ── Header ── */}
      <header className={styles.header}>
        <div className={styles.logoRow}>
          <span className={styles.appName}><span style={{color:'#FF6B00'}}>HPS/</span>e-Banking</span>
        </div>
        <nav className={styles.nav}>
          <button className={navCls('/cards')}        onClick={() => navigate('/cards')}>{t('cards')}</button>
          <button className={navCls('/transactions')} onClick={() => navigate('/transactions')}>{t('transactions')}</button>
          <button className={navCls('/dashboard')}    onClick={() => navigate('/dashboard')}>{t('dashboard')}</button>
          <button className={navCls('/settings')}     onClick={() => navigate('/settings')}>{t('settings')}</button>
        </nav>
        <div className={styles.headerRight}>
          <span className={styles.userName}>{user.firstName} {user.lastName}</span>
          <button className={styles.logoutBtn} onClick={onLogout}>{t('logout')}</button>
        </div>
      </header>

      <main className={styles.main}>
        <h1 className={styles.pageTitle}>{t('transactionHistory')}</h1>

        {/* ── Filters ── */}
        <div className={styles.filtersCard}>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Card</label>
            {cardsLoading ? (
              <span className={styles.filterLoading}>Loading…</span>
            ) : cards.length === 0 ? (
              <span className={styles.filterLoading}>No cards found</span>
            ) : (
              <select
                className={styles.filterSelect}
                value={selectedCard}
                onChange={e => setSelectedCard(e.target.value)}
              >
                {cards.map(c => (
                  <option key={c.cardNumber} value={c.cardNumber}>
                    {c.maskedPan}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>From</label>
            <input
              type="date"
              className={styles.filterDate}
              value={startDate}
              max={endDate || today}
              onChange={e => setStartDate(e.target.value)}
            />
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>To</label>
            <input
              type="date"
              className={styles.filterDate}
              value={endDate}
              min={startDate || '2024-01-01'}
              max={today}
              onChange={e => setEndDate(e.target.value)}
            />
          </div>

          {!isDefault && (
            <div className={styles.filterBtns}>
              <button className={styles.resetBtn} onClick={handleReset}>Reset</button>
            </div>
          )}

        </div>

        {/* ── Error ── */}
        {error && <div className={styles.errorBanner}>{error}</div>}

        {/* ── Loading ── */}
        {loading && (
          <div className={styles.loadingWrap}><div className={styles.spinner} /></div>
        )}

        {/* ── Empty ── */}
        {!loading && !error && txList.length === 0 && selectedCard && (
          <div className={styles.empty}>
            No transactions found for this card in the selected period. The transaction data covers January to April 2024.
          </div>
        )}

        {/* ── No card selected ── */}
        {!loading && !selectedCard && !cardsLoading && !error && (
          <div className={styles.empty}>Select a card to view transactions.</div>
        )}

        {/* ── Table ── */}
        {!loading && txList.length > 0 && (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t('date')}</th>
                    <th>{t('description')}</th>
                    <th>{t('merchant')}</th>
                    <th>{t('category')}</th>
                    <th>{'Type'}</th>
                    <th>{t('amount')}</th>
                    <th>{t('status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {txList.map(tx => (
                    <tr key={tx.transactionId}>
                      <td className={styles.tdDate}>{tx.transactionDate}</td>
                      <td className={styles.tdDesc}>{tx.description}</td>
                      <td>{tx.merchant?.name || ''}</td>
                      <td>
                        <span className={styles.catBadge}>
                          {tx.category || 'OTHER'}
                        </span>
                      </td>
                      <td>
                        <span className={tx.type === 'DEBIT' ? styles.typeDebit : styles.typeCredit}>
                          {tx.type}
                        </span>
                      </td>
                      <td className={tx.type === 'DEBIT' ? styles.amtDebit : styles.amtCredit}>
                        {tx.type === 'DEBIT' ? '−' : '+'}
                        {tx.amount.toFixed(2)} {tx.currency}
                      </td>
                      <td><span className={styles.statusBadge}>{tx.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data && (
              <div className={styles.pagination}>
                <button
                  className={styles.pageBtn}
                  disabled={data.page <= 1}
                  onClick={() => goToPage(data.page - 1)}
                >
                  ‹ Prev
                </button>
                <span className={styles.pageInfo}>
                  Page {data.page} of {data.totalPages} · {data.totalTransactions} transactions
                </span>
                <button
                  className={styles.pageBtn}
                  disabled={data.page >= data.totalPages}
                  onClick={() => goToPage(data.page + 1)}
                >
                  Next ›
                </button>
              </div>
            )}
          </>
        )}

      </main>
    </div>
  );
}
