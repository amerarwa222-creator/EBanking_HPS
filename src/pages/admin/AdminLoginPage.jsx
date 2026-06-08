import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin } from '../../services/api';
import styles from './AdminLoginPage.module.css';

export default function AdminLoginPage({ onAdminLogin }) {
  const navigate = useNavigate();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await adminLogin(email, password);
      onAdminLogin(data);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logoText}><span className={styles.logoOrange}>HPS/</span>Admin</div>
          <h1 className={styles.title}>Admin Portal</h1>
          <p className={styles.subtitle}>HPS e-Banking Management</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input type="email" className={styles.input} value={email}
              onChange={e => setEmail(e.target.value)} placeholder="admin@hps.ma" required autoComplete="email"/>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <input type="password" className={styles.input} value={password}
              onChange={e => setPassword(e.target.value)} placeholder="••••••••" required autoComplete="current-password"/>
          </div>
          {error && <div className={styles.error} role="alert">{error}</div>}
          <button type="submit" className={styles.button} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className={styles.backLink}>
          <a href="/" className={styles.backAnchor}>← Back to customer portal</a>
        </p>
      </div>
    </div>
  );
}
