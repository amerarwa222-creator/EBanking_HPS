import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/api';
import { useLanguage } from '../LanguageContext';
import styles from './LoginPage.module.css';

export default function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      if (data.role === 'ADMIN') {
        setError('Please use the Admin Access link to login as administrator');
        return;
      }
      onLoginSuccess(data);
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
          <div className={styles.logo}>
            <span className={styles.logoText}><span className={styles.logoOrange}>HPS/</span>e-Banking</span>
          </div>
          <p className={styles.subtitle}>{t('secureBanking')}</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>{t('email')}</label>
            <input
              id="email"
              type="email"
              className={styles.input}
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>{t('password')}</label>
            <input
              id="password"
              type="password"
              className={styles.input}
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className={styles.error} role="alert">
              {error}
            </div>
          )}

          <button type="submit" className={styles.button} disabled={loading}>
            {loading ? t('signIn') + '...' : t('signIn')}
          </button>
        </form>
        <p className={styles.registerLink}>
          Don't have an account? <Link to="/register" className={styles.registerAnchor}>Register</Link>
        </p>
        <p className={styles.adminLink}>
          <Link to="/admin/login" className={styles.adminAnchor}>Admin Access</Link>
        </p>
      </div>
    </div>
  );
}
