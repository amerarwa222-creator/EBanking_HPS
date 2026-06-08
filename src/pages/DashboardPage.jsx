import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { getCustomerCards, getCardTransactions } from '../services/api';
import { useLanguage } from '../LanguageContext';
import styles from './DashboardPage.module.css';

const today        = new Date().toISOString().slice(0, 10);
const DEFAULT_FROM = '2024-01-01';

const CAT_COLORS = {
  GROCERIES:     '#10b981',
  SUBSCRIPTIONS: '#6366f1',
  DINING:        '#f59e0b',
  TRANSPORT:     '#06b6d4',
  BILLS:         '#ef4444',
  SHOPPING:      '#ec4899',
  HEALTH:        '#14b8a6',
  ENTERTAINMENT: '#8b5cf6',
  OTHER:         '#9ca3af',
};

const MONTH_ABBR = {
  '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
  '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Aug',
  '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec',
};

const fmt       = n => (typeof n === 'number' && isFinite(n) ? n.toFixed(2) : '0.00');
const monthAbbr = yyyyMM => MONTH_ABBR[String(yyyyMM).slice(5)] || yyyyMM;

const renderPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.06) return null;
  const RAD = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + r * Math.cos(-midAngle * RAD);
  const y = cy + r * Math.sin(-midAngle * RAD);
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central"
      style={{ fontSize: 11, fontWeight: 700 }}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function DashboardPage({ user, onLogout }) {
  const { t }        = useLanguage();
  const navigate     = useNavigate();
  const { pathname } = useLocation();
  const navCls = path => `${styles.navBtn}${pathname === path ? ` ${styles.navBtnActive}` : ''}`;

  const [cards,        setCards]        = useState([]);
  const [selectedCard, setSelectedCard] = useState('');
  const [analytics,    setAnalytics]    = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [cardsLoading, setCardsLoading] = useState(true);
  const [error,        setError]        = useState('');
  const [fromDate,     setFromDate]     = useState(DEFAULT_FROM);
  const [toDate,       setToDate]       = useState(today);

  // ── Load the logged-in customer's cards ────────────────────────────────────
  useEffect(() => {
    setCardsLoading(true);
    getCustomerCards(user.customerId)
      .then(res => {
        const list = res.cards || [];
        setCards(list);
        if (list.length > 0) {
          setSelectedCard(list[0].cardNumber);
        } else {
          setLoading(false);
        }
      })
      .catch(err => { setError(err.message); setLoading(false); })
      .finally(() => setCardsLoading(false));
  }, [user.customerId]);

  // ── Fetch analytics whenever the selected card or date range changes ─────────
  useEffect(() => {
    if (!selectedCard) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    setAnalytics(null);
    getCardTransactions(selectedCard, user.customerId, {
      startDate: fromDate,
      endDate:   toDate,
      page:      1,
      pageSize:  10,
    })
      .then(res => {
        if (cancelled) return;
        if (res?.analytics) setAnalytics(res.analytics);
        else setError('No analytics data returned for this card.');
      })
      .catch(err => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [selectedCard, user.customerId, fromDate, toDate]);

  // ── Derived chart data ─────────────────────────────────────────────────────

  const categoryData = analytics
    ? Object.entries(analytics.spendingByCategory || {})
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
    : [];

  const monthlyData = analytics
    ? Object.entries(analytics.monthlyExpenses || {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([m, amount]) => ({ month: monthAbbr(m), amount }))
    : [];

  const merchantData = analytics
    ? Object.entries(analytics.spendingByMerchant || {})
        .map(([name, total]) => ({ name, total }))
        .sort((a, b) => b.total - a.total)
    : [];

  const categoryTableData = analytics
    ? Object.entries(analytics.spendingByCategory || {})
        .map(([name, total]) => ({
          name,
          total,
          count: analytics.transactionsPerCategory?.[name] || 0,
        }))
        .sort((a, b) => b.total - a.total)
    : [];

  const totalSpent = categoryData.reduce((s, d) => s + d.value, 0);
  const totalTx    = Object.values(analytics?.transactionsPerCategory || {}).reduce((s, v) => s + v, 0);
  const cvp        = analytics?.currentVsPreviousMonth;
  const hasData    = categoryData.length > 0;

  const selectedCardInfo = cards.find(c => c.cardNumber === selectedCard);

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
          <button className={styles.logoutBtn} onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main className={styles.main}>

        {/* ── Title + card selector ── */}
        <div className={styles.titleRow}>
          <div>
            <h1 className={styles.pageTitle}>Analytics Dashboard</h1>
            <p className={styles.pageSubtitle}>
              {selectedCardInfo
                ? `${selectedCardInfo.maskedPan} · ${fromDate} → ${toDate}`
                : 'Loading…'}
            </p>
          </div>
          {!cardsLoading && cards.length > 0 && (
            <select
              className={styles.cardSelect}
              value={selectedCard}
              onChange={e => setSelectedCard(e.target.value)}
              disabled={loading}
            >
              {cards.map(c => (
                <option key={c.cardNumber} value={c.cardNumber}>
                  {c.maskedPan}
                  {c.cardProduct ? ` (${c.cardProduct.replace('_', ' ')})` : ''}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* ── Date filter ── */}
        <div className={styles.dateFilter}>
          <span className={styles.dateFilterLabel}>Period</span>
          <div className={styles.dateFilterInputs}>
            <div className={styles.dateFilterField}>
              <label className={styles.dateLabel}>From</label>
              <input
                type="date"
                className={styles.dateInput}
                value={fromDate}
                max={toDate}
                onChange={e => setFromDate(e.target.value)}
              />
            </div>
            <span className={styles.dateSeparator}>→</span>
            <div className={styles.dateFilterField}>
              <label className={styles.dateLabel}>To</label>
              <input
                type="date"
                className={styles.dateInput}
                value={toDate}
                min={fromDate}
                max={today}
                onChange={e => setToDate(e.target.value)}
              />
            </div>
            {(fromDate !== DEFAULT_FROM || toDate !== today) && (
              <button
                className={styles.dateResetBtn}
                onClick={() => { setFromDate(DEFAULT_FROM); setToDate(today); }}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* ── Error ── */}
        {error && <div className={styles.errorBanner}>{error}</div>}

        {/* ── Spinner ── */}
        {loading && (
          <div className={styles.loadingWrap}>
            <div className={styles.spinner} />
            <span className={styles.loadingText}>Loading analytics…</span>
          </div>
        )}

        {/* ── No cards ── */}
        {!cardsLoading && !loading && cards.length === 0 && !error && (
          <div className={styles.empty}>No cards found for this account.</div>
        )}

        {/* ── No data for this card ── */}
        {!loading && analytics && !hasData && (
          <div className={styles.noDataBanner}>
            No transaction data available for this card.
          </div>
        )}

        {/* ── Dashboard content ── */}
        {!loading && analytics && hasData && (
          <>
            {/* 4 Summary cards */}
            <div className={styles.metricsGrid}>

              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>{t('totalSpent')}</span>
                <span className={styles.metricValue}>DH {fmt(totalSpent)}</span>
                <span className={styles.metricSub}>{totalTx} transactions</span>
              </div>

              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>{t('topCategory')}</span>
                <span className={styles.metricValue}>
                  {analytics.topCategory?.category || 'N/A'}
                </span>
                <span className={styles.metricSub}>
                  DH {fmt(analytics.topCategory?.total)}
                </span>
              </div>

              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>{t('topMerchant')}</span>
                <span className={styles.metricValue}>
                  {analytics.topMerchant?.merchant || 'N/A'}
                </span>
                <span className={styles.metricSub}>
                  DH {fmt(analytics.topMerchant?.total)}
                </span>
              </div>

              <div className={`${styles.metricCard} ${
                cvp?.trend === 'UP'   ? styles.metricUp   :
                cvp?.trend === 'DOWN' ? styles.metricDown : ''
              }`}>
                <span className={styles.metricLabel}>{t('monthlyTrend')}</span>
                <span className={styles.metricValue}>
                  {cvp?.percentageChange != null
                    ? `${cvp.trend === 'UP' ? '+' : ''}${cvp.percentageChange}%`
                    : 'N/A'}
                </span>
                <span className={styles.metricSub}>
                  {cvp?.previousMonth
                    ? `vs ${monthAbbr(cvp.previousMonth)}`
                    : 'vs N/A'}
                </span>
              </div>

            </div>

            {/* Insight banner */}
            {analytics.insightMessage && analytics.insightMessage !== 'Not enough data to compare months' && (
              <div className={`${styles.insightBanner} ${
                cvp?.trend === 'UP'   ? styles.insightUp   :
                cvp?.trend === 'DOWN' ? styles.insightDown : ''
              }`}>
                <span>{analytics.insightMessage}</span>
              </div>
            )}

            {/* Charts */}
            <div className={styles.chartsGrid}>

              {/* Monthly expenses — Bar chart */}
              <div className={styles.chartCard}>
                <h2 className={styles.chartTitle}>Monthly Expenses</h2>
                {monthlyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={monthlyData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 13, fontWeight: 600, fill: '#374151' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={v => `DH ${v}`}
                      />
                      <Tooltip
                        formatter={v => [`DH ${fmt(v)}`, 'Total Spent']}
                        contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13 }}
                        cursor={{ fill: '#eff6ff' }}
                      />
                      <Bar dataKey="amount" fill="#1a56db" radius={[6, 6, 0, 0]} maxBarSize={64} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className={styles.chartEmpty}>No monthly data available.</p>
                )}
                {cvp && cvp.previousMonth && cvp.percentageChange != null && monthlyData.length > 1 && (
                  <div className={styles.trendRow}>
                    <span className={cvp.trend === 'UP' ? styles.trendUp : styles.trendDown}>
                      {cvp.trend === 'UP' ? '↑' : '↓'}&nbsp;
                      {Math.abs(cvp.percentageChange)}% vs {monthAbbr(cvp.previousMonth)}
                    </span>
                  </div>
                )}
              </div>

              {/* Spending by category — Pie chart */}
              <div className={styles.chartCard}>
                <h2 className={styles.chartTitle}>Spending by Category</h2>
                <div className={styles.pieRow}>
                  <div className={styles.pieWrap}>
                    <ResponsiveContainer width="100%" height={240}>
                      <PieChart>
                        <Pie
                          data={categoryData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={95}
                          paddingAngle={2}
                          labelLine={false}
                          label={renderPieLabel}
                        >
                          {categoryData.map(entry => (
                            <Cell key={entry.name} fill={CAT_COLORS[entry.name] || '#9ca3af'} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={v => [`DH ${fmt(v)}`, 'Spent']}
                          contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className={styles.pieLegend}>
                    {categoryData.map(item => (
                      <div key={item.name} className={styles.legendRow}>
                        <span
                          className={styles.legendDot}
                          style={{ background: CAT_COLORS[item.name] || '#9ca3af' }}
                        />
                        <span className={styles.legendLabel}>
                          {item.name}
                        </span>
                        <span className={styles.legendAmt}>DH {fmt(item.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>

            {/* Breakdown tables */}
            <div className={styles.tablesGrid}>

              {/* Spending by merchant */}
              <div className={styles.tableCard}>
                <h2 className={styles.chartTitle}>Spending by Merchant</h2>
                <table className={styles.analyticsTable}>
                  <thead>
                    <tr>
                      <th>Merchant</th>
                      <th className={styles.analyticsAmt}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {merchantData.map(({ name, total }) => (
                      <tr key={name}>
                        <td>{name}</td>
                        <td className={styles.analyticsAmt}>DH {fmt(total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Transactions per category */}
              <div className={styles.tableCard}>
                <h2 className={styles.chartTitle}>Transactions per Category</h2>
                <table className={styles.analyticsTable}>
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th className={styles.analyticsCount}>Count</th>
                      <th className={styles.analyticsAmt}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoryTableData.map(({ name, count, total }) => (
                      <tr key={name}>
                        <td>{name}</td>
                        <td className={styles.analyticsCount}>{count}</td>
                        <td className={styles.analyticsAmt}>DH {fmt(total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          </>
        )}

      </main>
    </div>
  );
}
