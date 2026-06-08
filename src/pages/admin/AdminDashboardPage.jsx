import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts';
import { getAdminStats, getAdminStatsCharts, getAdminRecentActivity } from '../../services/api';
import AdminSidebar from './AdminSidebar';
import styles from './AdminLayout.module.css';

const TYPE_COLORS   = { PHYSICAL: '#FF6B00', VIRTUAL: '#6366f1', PREPAID: '#10b981' };
const STATUS_COLORS = { ACTIVE: '#10b981', BLOCKED: '#ef4444', INACTIVE: '#9ca3af' };
const MONTH_ABBR    = { '01':'Jan','02':'Feb','03':'Mar','04':'Apr','05':'May','06':'Jun','07':'Jul','08':'Aug','09':'Sep','10':'Oct','11':'Nov','12':'Dec' };

const fmt = n => (typeof n === 'number' ? n.toFixed(2) : '0.00');

export default function AdminDashboardPage({ admin, onAdminLogout }) {
  const [stats,    setStats]    = useState(null);
  const [charts,   setCharts]   = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  useEffect(() => {
    Promise.all([getAdminStats(), getAdminStatsCharts(), getAdminRecentActivity()])
      .then(([s, c, a]) => { setStats(s); setCharts(c); setActivity(a.activity || []); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const monthlyData = charts
    ? Object.entries(charts.transactionsByMonth)
        .sort(([a],[b]) => a.localeCompare(b))
        .map(([m, count]) => ({ month: MONTH_ABBR[m.slice(5)] || m.slice(5), count }))
    : [];

  const typeData   = charts ? Object.entries(charts.cardsByType).map(([name, value]) => ({ name, value })) : [];
  const statusData = charts ? Object.entries(charts.cardsByStatus).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className={styles.shell}>
      <AdminSidebar admin={admin} onAdminLogout={onAdminLogout}/>

      <main className={styles.main}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.pageSubtitle}>Overview of the HPS e-Banking platform</p>
        </div>

        {error && <div className={styles.errorBanner}>{error}</div>}
        {loading && <div className={styles.loading}>Loading…</div>}

        {/* Stat cards */}
        {stats && (
          <div className={styles.statsGrid}>
            <div className={`${styles.statCard} ${styles.statCardOrange}`}>
              <div className={styles.statLabel}>Total Customers</div>
              <div className={styles.statValue}>{stats.totalCustomers}</div>
            </div>
            <div className={`${styles.statCard} ${styles.statCardGreen}`}>
              <div className={styles.statLabel}>Total Cards</div>
              <div className={styles.statValue}>{stats.totalCards}</div>
            </div>
            <div className={`${styles.statCard} ${styles.statCardGreen}`}>
              <div className={styles.statLabel}>Active Cards</div>
              <div className={styles.statValue}>{stats.totalActiveCards}</div>
            </div>
            <div className={`${styles.statCard} ${styles.statCardRed}`}>
              <div className={styles.statLabel}>Blocked Cards</div>
              <div className={styles.statValue}>{stats.totalBlockedCards}</div>
            </div>
            <div className={`${styles.statCard} ${stats.pendingUsers > 0 ? styles.statCardYellow : styles.statCardGray}`}>
              <div className={styles.statLabel}>Pending Users</div>
              <div className={styles.statValue}>{stats.pendingUsers}</div>
            </div>
          </div>
        )}

        {/* Charts row */}
        {charts && (
          <div className={styles.chartsRow}>

            {/* Transactions per month */}
            <div className={styles.chartBox}>
              <div className={styles.chartTitle}>Transactions per Month</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false}/>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false}/>
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false}/>
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} cursor={{ fill: '#fff7f2' }}/>
                  <Bar dataKey="count" fill="#FF6B00" radius={[4,4,0,0]} maxBarSize={40}/>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Cards by type */}
            <div className={styles.chartBox}>
              <div className={styles.chartTitle}>Cards by Type</div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={typeData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                    outerRadius={70} paddingAngle={3}
                    label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}
                    labelLine={false}>
                    {typeData.map(e => <Cell key={e.name} fill={TYPE_COLORS[e.name] || '#9ca3af'}/>)}
                  </Pie>
                  <Tooltip formatter={(v,n) => [v, n]} contentStyle={{ borderRadius: 8, fontSize: 12 }}/>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Cards by status */}
            <div className={styles.chartBox}>
              <div className={styles.chartTitle}>Cards by Status</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={statusData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false}/>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false}/>
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false}/>
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} cursor={{ fill: '#f9fafb' }}/>
                  <Bar dataKey="value" radius={[4,4,0,0]} maxBarSize={50}>
                    {statusData.map(e => <Cell key={e.name} fill={STATUS_COLORS[e.name] || '#9ca3af'}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

          </div>
        )}

        {/* Recent activity */}
        <div className={styles.tableCard} style={{ marginTop: 20 }}>
          <div className={styles.tableToolbar}>
            <span style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>Recent Activity</span>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>Last 5 transactions platform-wide</span>
          </div>
          {activity.length === 0 ? (
            <div className={styles.empty}>No transactions yet.</div>
          ) : (
            <table>
              <thead>
                <tr><th>Customer</th><th>Amount</th><th>Date</th><th>Type</th><th>Description</th></tr>
              </thead>
              <tbody>
                {activity.map(t => (
                  <tr key={t.transactionId}>
                    <td>{t.customerName}</td>
                    <td style={{ fontWeight: 700 }}>{fmt(t.amount)} {t.currency}</td>
                    <td>{String(t.transactionDate).slice(0, 10)}</td>
                    <td>
                      <span className={`${styles.badge} ${t.type === 'DEBIT' ? styles.badgePending : styles.badgeActive}`}>
                        {t.type}
                      </span>
                    </td>
                    <td>{t.description}</td>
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
