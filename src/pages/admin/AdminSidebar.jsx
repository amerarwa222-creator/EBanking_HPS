import { useNavigate, useLocation } from 'react-router-dom';
import styles from './AdminLayout.module.css';

const NAV = [
  { path: '/admin/dashboard',    label: 'Dashboard' },
  { path: '/admin/customers',    label: 'Customers' },
  { path: '/admin/cards',        label: 'Cards' },
  { path: '/admin/transactions', label: 'Transactions' },
];

export default function AdminSidebar({ admin, onAdminLogout }) {
  const navigate     = useNavigate();
  const { pathname } = useLocation();

  function handleLogout() { onAdminLogout(); navigate('/admin/login'); }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarLogo}><span className={styles.logoOrange}>HPS/</span>Admin</div>
      <nav className={styles.sidebarNav}>
        {NAV.map(({ path, label }) => (
          <button
            key={path}
            className={`${styles.navItem} ${pathname === path ? styles.navItemActive : ''}`}
            onClick={() => navigate(path)}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className={styles.sidebarBottom}>
        <span className={styles.adminName}>{admin?.firstName} {admin?.lastName}</span>
        <button className={styles.logoutBtn} onClick={handleLogout}>Logout</button>
      </div>
    </aside>
  );
}
