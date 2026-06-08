import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createCardForCustomer } from '../services/api';
import { useLanguage } from '../LanguageContext';
import styles from './CreateCardPage.module.css';

const CARD_DESCRIPTIONS = {
  PHYSICAL: 'Standard card delivered to your address',
  VIRTUAL:  'Digital-only card for online purchases',
  PREPAID:  'Prepaid card with a fixed balance',
};

export default function CreateCardPage({ user, onLogout }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const navCls = path => `${styles.navBtn}${pathname === path ? ` ${styles.navBtnActive}` : ''}`;

  const { t } = useLanguage();
  const [cardType, setCardType] = useState('PHYSICAL');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await createCardForCustomer(user.customerId, cardType, user.customerId);
      navigate('/cards', { state: { createdCard: data } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    onLogout();
    navigate('/');
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.logoRow}>
          <span className={styles.appName}><span style={{color:'#FF6B00'}}>HPS/</span>e-Banking</span>
        </div>
        <nav className={styles.nav}>
          <button className={navCls('/cards')}        onClick={() => navigate('/cards')}>{t('nav_cards')}</button>
          <button className={navCls('/transactions')} onClick={() => navigate('/transactions')}>{t('nav_transactions')}</button>
          <button className={navCls('/dashboard')}    onClick={() => navigate('/dashboard')}>{t('nav_dashboard')}</button>
          <button className={navCls('/settings')}     onClick={() => navigate('/settings')}>{t('nav_settings')}</button>
        </nav>
        <div className={styles.headerRight}>
          <span className={styles.userName}>{user.firstName} {user.lastName}</span>
          <button className={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.titleRow}>
          <h1 className={styles.pageTitle}>Create New Card</h1>
          <button className={styles.backBtn} onClick={() => navigate('/cards')}>← Back</button>
        </div>

        {error && <div className={styles.errorBanner} role="alert">{error}</div>}

        <form className={styles.form} onSubmit={handleSubmit}>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Card Holder</h2>
            <div className={styles.holderRow}>
              <div className={styles.holderAvatar}>
                {user.firstName[0]}{user.lastName[0]}
              </div>
              <div>
                <div className={styles.holderName}>{user.firstName} {user.lastName}</div>
                <div className={styles.holderSub}>Card will be issued to this account</div>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Card Type</h2>
            <div className={styles.cardTypeRow}>
              {['PHYSICAL', 'VIRTUAL', 'PREPAID'].map(type => (
                <label
                  key={type}
                  className={`${styles.cardTypeOption} ${cardType === type ? styles.cardTypeSelected : ''}`}
                >
                  <input
                    type="radio"
                    name="cardType"
                    value={type}
                    checked={cardType === type}
                    onChange={() => setCardType(type)}
                    className={styles.radioHidden}
                  />
                  <span className={styles.cardTypeName}>{type}</span>
                  <span className={styles.cardTypeDesc}>{CARD_DESCRIPTIONS[type]}</span>
                </label>
              ))}
            </div>
          </section>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? 'Creating Card…' : 'Create Card'}
          </button>
        </form>
      </main>
    </div>
  );
}
