import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getCustomerProfile, updateCustomerProfile } from '../services/api';
import { useLanguage } from '../LanguageContext';
import styles from './SettingsPage.module.css';

export default function SettingsPage({ user, onLogout }) {
  const { language, setLanguage, t } = useLanguage();
  const navigate     = useNavigate();
  const { pathname } = useLocation();
  const navCls = path => `${styles.navBtn}${pathname === path ? ` ${styles.navBtnActive}` : ''}`;

  const [form, setForm] = useState({
    phone:       '',
    addressLine1:'',
    city:        '',
    zipCode:     '',
    country:     '',
    languageCode: language,
  });
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState('');

  useEffect(() => {
    getCustomerProfile(user.customerId)
      .then(data => {
        const addr = data.primaryAddress || {};
        setForm({
          phone:        data.phone        || '',
          addressLine1: addr.street       || addr.addressLine1 || '',
          city:         addr.city         || '',
          zipCode:      addr.postalCode   || addr.zipCode      || '',
          country:      addr.country      || '',
          languageCode: data.languageCode || lang,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user.customerId]);

  function set(field) { return e => setForm(f => ({ ...f, [field]: e.target.value })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await updateCustomerProfile(user.customerId, {
        phone: form.phone,
        primaryAddress: {
          street:     form.addressLine1,
          city:       form.city,
          postalCode: form.zipCode,
          country:    form.country,
        },
        languageCode: form.languageCode,
      });
      setSuccess('Profile updated successfully');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() { onLogout(); navigate('/'); }
  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className={styles.page}>

      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.appName}><span className={styles.appNameOrange}>HPS/</span>e-Banking</span>
        </div>
        <nav className={styles.nav}>
          <button className={navCls('/cards')}        onClick={() => navigate('/cards')}>{t('myCards')}</button>
          <button className={navCls('/transactions')} onClick={() => navigate('/transactions')}>{t('transactions')}</button>
          <button className={navCls('/dashboard')}    onClick={() => navigate('/dashboard')}>{t('dashboard')}</button>
          <button className={navCls('/settings')}     onClick={() => navigate('/settings')}>{t('settings')}</button>
        </nav>
        <div className={styles.headerRight}>
          <div className={styles.userAvatar}>{initials}</div>
          <span className={styles.userName}>{user.firstName} {user.lastName}</span>
          <button className={styles.logoutIconBtn} onClick={handleLogout} aria-label="Logout">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.titleRow}>
          <h1 className={styles.pageTitle}>{t('settings')}</h1>
        </div>

        {loading ? (
          <div className={styles.loadingWrap}><div className={styles.spinner}/><span>Loading…</span></div>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{'Contact'}</h2>
              <div className={styles.field}>
                <label className={styles.label}>{'Phone Number'}</label>
                <input className={styles.input} value={form.phone}
                  onChange={set('phone')} placeholder="+212661234567"/>
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{'Primary Address'}</h2>
              <div className={styles.grid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label className={styles.label}>{'Address'}</label>
                  <input className={styles.input} value={form.addressLine1}
                    onChange={set('addressLine1')} placeholder="123 Boulevard Zerktouni"/>
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>{'City'}</label>
                  <input className={styles.input} value={form.city}
                    onChange={set('city')} placeholder="Casablanca"/>
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>{'Zip Code'}</label>
                  <input className={styles.input} value={form.zipCode}
                    onChange={set('zipCode')} placeholder="20000"/>
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Country Code</label>
                  <input className={styles.input} value={form.country}
                    onChange={set('country')} placeholder="MA" maxLength={2}/>
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{'Preferences'}</h2>
              <div className={styles.field}>
                <label className={styles.label}>{'Language'}</label>
                <select
                  className={styles.input}
                  value={form.languageCode}
                  onChange={e => {
                    const v = e.target.value;
                    setForm(f => ({ ...f, languageCode: v }));
                    setLanguage(v);
                  }}
                >
                  <option value="EN">English (EN)</option>
                  <option value="FR">Français (FR)</option>
                </select>
              </div>
            </section>

            {error   && <div className={styles.errorBanner}  role="alert">{error}</div>}
            {success && <div className={styles.successBanner} role="status">{success}</div>}

            <button type="submit" className={styles.saveBtn} disabled={saving}>
              {saving ? 'Saving...' : t('saveChanges')}
            </button>

          </form>
        )}
      </main>
    </div>
  );
}
