import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getCustomerCards, getCardInfo, performCardAction, deleteCard } from '../services/api';
import { useLanguage } from '../LanguageContext';
import styles from './CardDetailsPage.module.css';

const BLOCK_REASONS = ['FRAUD', 'LOST', 'STOLEN'];
// STATUS_LABELS is defined inside component to support i18n (see below)
const STATUS_CLASS  = { ACTIVE: 'statusActive', INACTIVE: 'statusInactive', BLOCKED: 'statusBlocked' };

function formatPan(raw) {
  if (!raw) return '';
  const digits = String(raw).replace(/\D/g, '');
  return digits.replace(/(.{4})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4');
}

function cardGradient(cardProduct) {
  const p = (cardProduct || '').toUpperCase();
  if (p.includes('MASTERCARD')) return 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)';
  if (p.includes('CREDIT'))     return 'linear-gradient(135deg, #0f172a 0%, #1e40af 100%)';
  return 'linear-gradient(135deg, #059669 0%, #047857 100%)';
}

function NetworkLogo({ cardProduct }) {
  const p = (cardProduct || '').toUpperCase();
  if (p.includes('MASTERCARD')) {
    return (
      <svg width="42" height="26" viewBox="0 0 42 26" aria-label="Mastercard">
        <circle cx="15" cy="13" r="13" fill="#eb001b" opacity="0.85"/>
        <circle cx="27" cy="13" r="13" fill="#f79e1b" opacity="0.85"/>
      </svg>
    );
  }
  return <span className={styles.visaLogo}>VISA</span>;
}

function Chip() {
  return (
    <svg width="36" height="28" viewBox="0 0 32 24" fill="none" aria-hidden="true">
      <rect width="32" height="24" rx="4" fill="#f5c542" opacity="0.9"/>
      <rect x="10" y="6" width="12" height="12" rx="2" stroke="#b8860b" strokeWidth="1.5" fill="none"/>
      <line x1="16" y1="6" x2="16" y2="18" stroke="#b8860b" strokeWidth="1"/>
      <line x1="10" y1="12" x2="22" y2="12" stroke="#b8860b" strokeWidth="1"/>
    </svg>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function ActionBtn({ label, variant, disabled, loading, onClick }) {
  return (
    <button
      className={`${styles.actionBtn} ${styles[`actionBtn_${variant}`]}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading && <span className={styles.btnSpinner}/>}
      {label}
    </button>
  );
}

export default function CardDetailsPage({ user, onLogout }) {
  const { t } = useLanguage();
  const STATUS_LABELS = { ACTIVE: t('active'), INACTIVE: t('inactive'), BLOCKED: t('blocked') };
  const navigate  = useNavigate();
  const location  = useLocation();
  const { pathname } = location;
  const navCls = path => `${styles.navBtn}${pathname === path ? ` ${styles.navBtnActive}` : ''}`;

  // Prefer newly created card on redirect from /create-card
  const createdCardNumber = location.state?.createdCard?.cardNumber || null;

  // Banner from /create-card redirect
  const [newCardBanner, setNewCardBanner] = useState(location.state?.createdCard?.maskedPan || '');
  const bannerTimerRef = useRef(null);
  useEffect(() => {
    if (newCardBanner) {
      bannerTimerRef.current = setTimeout(() => setNewCardBanner(''), 6000);
      return () => clearTimeout(bannerTimerRef.current);
    }
  }, [newCardBanner]);

  // Card data
  const [customerCards,  setCustomerCards]  = useState([]);
  const [allCardDetails, setAllCardDetails] = useState({});
  const [loadingCards,   setLoadingCards]   = useState(true);
  const [cardsError,     setCardsError]     = useState('');

  // Selection
  const [selectedCardNumber, setSelectedCardNumber] = useState(null);

  // Per-card reveal state: { [cardNumber]: true/false }
  const [revealedCards, setRevealedCards] = useState({});

  function toggleReveal(cardNumber, e) {
    e.stopPropagation();
    setRevealedCards(prev => ({ ...prev, [cardNumber]: !prev[cardNumber] }));
  }

  // Actions
  const [actionLoading,    setActionLoading]    = useState('');
  const [actionError,      setActionError]      = useState('');
  const [actionSuccess,    setActionSuccess]    = useState('');
  const [showBlockReasons, setShowBlockReasons] = useState(false);

  // Delete
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLoading,     setDeleteLoading]     = useState(false);
  const [deleteError,       setDeleteError]       = useState('');

  // Modal (View Details)
  const [modalCard, setModalCard] = useState(null);

  // Auto-clear success after 4 s
  const successTimerRef = useRef(null);
  useEffect(() => {
    if (actionSuccess) {
      clearTimeout(successTimerRef.current);
      successTimerRef.current = setTimeout(() => setActionSuccess(''), 4000);
      return () => clearTimeout(successTimerRef.current);
    }
  }, [actionSuccess]);

  // Load card list + all details in parallel
  // preferCardNumber: auto-select this card instead of the first one
  const refreshAll = useCallback(async (autoSelect = false, preferCardNumber = null) => {
    if (autoSelect) setLoadingCards(true);
    setCardsError('');
    try {
      const res  = await getCustomerCards(user.customerId);
      const list = res.cards || [];
      setCustomerCards(list);
      if (autoSelect && list.length > 0) {
        const preferred = preferCardNumber && list.find(c => c.cardNumber === preferCardNumber);
        setSelectedCardNumber(preferred ? preferred.cardNumber : list[0].cardNumber);
      }
      if (list.length > 0) {
        const detailsArr = await Promise.all(
          list.map(c => getCardInfo(c.cardNumber, user.customerId).catch(() => null))
        );
        const map = {};
        list.forEach((c, i) => { map[c.cardNumber] = detailsArr[i]; });
        setAllCardDetails(map);
      }
    } catch (err) {
      setCardsError(err.message);
    } finally {
      if (autoSelect) setLoadingCards(false);
    }
  }, [user.customerId]);

  useEffect(() => {
    refreshAll(true, createdCardNumber);
  }, [refreshAll, createdCardNumber]);

  // Derived stats
  const activeCount  = customerCards.filter(c => c.status === 'ACTIVE').length;
  const totalBalance = Object.values(allCardDetails)
    .reduce((sum, d) => sum + (d?.account?.balance || 0), 0);

  const card      = allCardDetails[selectedCardNumber] ?? null;
  const isBlocked = card?.isBlocked;
  const status    = card?.status;

  function selectCard(cardNumber) {
    if (cardNumber === selectedCardNumber) return;
    setSelectedCardNumber(cardNumber);
    setActionSuccess('');
    setActionError('');
    setShowBlockReasons(false);
  }

  async function handleDeleteCard() {
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await deleteCard(selectedCardNumber, user.customerId);
      setShowDeleteConfirm(false);
      setActionSuccess('Card deleted successfully');
      await refreshAll(true);
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleAction(action, reason) {
    setActionLoading(action);
    setActionError('');
    setActionSuccess('');
    setShowBlockReasons(false);
    try {
      const result = await performCardAction(selectedCardNumber, action, user.customerId, reason);
      setActionSuccess(result.message || `Card ${action.toLowerCase()}d successfully`);
      await refreshAll(false);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading('');
    }
  }

  function handleLogout() { onLogout(); navigate('/'); }

  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className={styles.page}>

      {/* ── Header ── */}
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
          <button className={styles.logoutIconBtn} onClick={handleLogout} aria-label="Logout" title="Logout">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </header>

      <main className={styles.main}>

        {/* Title + create card */}
        <div className={styles.titleRow}>
          <h1 className={styles.pageTitle}>{t('myCards')}</h1>
          <button className={styles.createCardBtn} onClick={() => navigate('/create-card')}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            {t('createCard')}
          </button>
        </div>

        {/* New card banner */}
        {newCardBanner && (
          <div className={styles.successBanner} role="status">
            New card {newCardBanner} created successfully. Activate it to start using it.
          </div>
        )}

        {/* Loading */}
        {loadingCards && (
          <div className={styles.loadingWrap}>
            <div className={styles.spinner}/>
            <span>Loading your cards…</span>
          </div>
        )}

        {/* Errors / empty */}
        {cardsError && !loadingCards && (
          <div className={styles.errorBanner} role="alert">{cardsError}</div>
        )}
        {!loadingCards && customerCards.length === 0 && !cardsError && (
          <div className={styles.emptyState}>No cards found for this account.</div>
        )}

        {/* Main content */}
        {!loadingCards && customerCards.length > 0 && (
          <>
            {/* Summary stats */}
            <div className={styles.statsRow}>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{customerCards.length}</span>
                <span className={styles.statLabel}>{'Total Cards'}</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{activeCount}</span>
                <span className={styles.statLabel}>{t('active')}</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>
                  {totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} DH
                </span>
                <span className={styles.statLabel}>{'Total Balance'}</span>
              </div>
            </div>

            {/* Cards grid — div wrapper so we can nest the eye <button> inside */}
            <div className={styles.cardsGrid}>
              {customerCards.map(c => {
                const isRevealed   = !!revealedCards[c.cardNumber];
                const fullPan      = allCardDetails[c.cardNumber]?.cardNumber;
                const displayedPan = isRevealed && fullPan ? formatPan(fullPan) : c.maskedPan;

                return (
                  <div
                    key={c.cardNumber}
                    className={`${styles.cardTile} ${selectedCardNumber === c.cardNumber ? styles.cardTileSelected : ''}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => selectCard(c.cardNumber)}
                    onDoubleClick={() => setModalCard(c.cardNumber)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectCard(c.cardNumber); } }}
                  >
                    {/* Visual card */}
                    <div
                      className={`${styles.miniCard} ${c.status === 'BLOCKED' ? styles.miniCardBlocked : ''}`}
                      style={{ background: cardGradient(c.cardProduct) }}
                    >
                      <div className={styles.miniCardTop}>
                        <span className={styles.miniCardBank}>HPS</span>
                        <Chip/>
                      </div>

                      {/* PAN row with per-card eye toggle */}
                      <div className={styles.miniCardPanRow}>
                        <span className={styles.miniCardPan}>{displayedPan}</span>
                        <button
                          className={styles.miniCardEyeBtn}
                          onClick={e => toggleReveal(c.cardNumber, e)}
                          aria-label={isRevealed ? 'Hide card number' : 'Show card number'}
                          title={isRevealed ? 'Hide card number' : 'Show card number'}
                        >
                          <EyeIcon open={isRevealed}/>
                        </button>
                      </div>

                      <div className={styles.miniCardBottom}>
                        <div>
                          <div className={styles.miniCardLabel}>Card Holder</div>
                          <div className={styles.miniCardValue}>{c.cardHolderName}</div>
                        </div>
                        <div>
                          <div className={styles.miniCardLabel}>Expires</div>
                          <div className={styles.miniCardValue}>{c.expiryDate}</div>
                        </div>
                        <NetworkLogo cardProduct={c.cardProduct}/>
                      </div>
                    </div>

                    {/* Card tile footer */}
                    <div className={styles.cardTileFooter}>
                      <span className={styles.cardTileProduct}>{(c.cardProduct || '').replace(/_/g, ' ')}</span>
                      <span className={`${styles.statusBadge} ${styles[STATUS_CLASS[c.status] || 'statusInactive']}`}>
                        {STATUS_LABELS[c.status] || c.status}
                      </span>
                      <button
                        className={styles.viewDetailsBtn}
                        onClick={e => { e.stopPropagation(); setModalCard(c.cardNumber); }}
                        title="View full details"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected card panel */}
            {selectedCardNumber && (
              <div className={styles.selectedSection}>
                {!card ? (
                  <div className={styles.loadingWrap}>
                    <div className={styles.spinner}/>
                    <span>Loading card details…</span>
                  </div>
                ) : (
                  <>
                    {/* Panel header */}
                    <div className={styles.panelHeader}>
                      <div className={styles.panelHeaderLeft}>
                        <span className={`${styles.statusBadge} ${styles[STATUS_CLASS[status] || 'statusInactive']}`}>
                          {STATUS_LABELS[status] || status}
                        </span>
                        <span className={styles.panelPan}>
                          {revealedCards[selectedCardNumber] && card.cardNumber
                            ? formatPan(card.cardNumber)
                            : card.maskedPan}
                        </span>
                        <span className={styles.panelHolder}>{card.cardHolderName}</span>
                      </div>
                      <button
                        className={styles.eyeBtn}
                        onClick={e => toggleReveal(selectedCardNumber, e)}
                        aria-label={revealedCards[selectedCardNumber] ? 'Hide card number' : 'Show card number'}
                        title={revealedCards[selectedCardNumber] ? 'Hide card number' : 'Show card number'}
                      >
                        <EyeIcon open={!!revealedCards[selectedCardNumber]}/>
                      </button>
                    </div>

                    {/* Action feedback */}
                    {actionSuccess && <div className={styles.successBanner} role="status">{actionSuccess}</div>}
                    {actionError   && <div className={styles.errorBanner}  role="alert">{actionError}</div>}

                    {/* Action buttons */}
                    <div className={styles.actionBtns}>
                      <ActionBtn
                        label={t('activate')} variant="activate"
                        loading={actionLoading === 'ACTIVATE'}
                        disabled={status === 'ACTIVE' || isBlocked}
                        onClick={() => handleAction('ACTIVATE')}
                      />
                      <ActionBtn
                        label={t('deactivate')} variant="deactivate"
                        loading={actionLoading === 'DEACTIVATE'}
                        disabled={status === 'INACTIVE' || isBlocked}
                        onClick={() => handleAction('DEACTIVATE')}
                      />
                      {isBlocked ? (
                        <ActionBtn
                          label={t('unblock')} variant="unblock"
                          loading={actionLoading === 'UNBLOCK'}
                          disabled={false}
                          onClick={() => handleAction('UNBLOCK')}
                        />
                      ) : (
                        <ActionBtn
                          label={t('block')} variant="block"
                          loading={actionLoading === 'BLOCK'}
                          disabled={false}
                          onClick={() => { setShowBlockReasons(v => !v); setActionError(''); setActionSuccess(''); }}
                        />
                      )}
                      <ActionBtn
                        label={'History'} variant="history"
                        loading={false} disabled={false}
                        onClick={() => navigate('/transactions')}
                      />
                    </div>

                    {/* Block reason picker */}
                    {showBlockReasons && !isBlocked && (
                      <div className={styles.reasonPicker}>
                        <p className={styles.reasonLabel}>{'Select a reason to block this card:'}</p>
                        <div className={styles.reasonRow}>
                          {BLOCK_REASONS.map(r => (
                            <button
                              key={r}
                              className={styles.reasonBtn}
                              disabled={!!actionLoading}
                              onClick={() => handleAction('BLOCK', r)}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Delete card — only for INACTIVE cards with 0 balance */}
                    {status === 'INACTIVE' && card.account?.balance === 0 && (
                      <div className={styles.deleteSection}>
                        {!showDeleteConfirm ? (
                          <button
                            className={styles.deleteBtn}
                            onClick={() => { setShowDeleteConfirm(true); setDeleteError(''); }}
                          >
                            Delete Card
                          </button>
                        ) : (
                          <div className={styles.deleteConfirmBox}>
                            <p className={styles.deleteConfirmText}>
                              Are you sure you want to delete this card? This action cannot be undone.
                            </p>
                            <div className={styles.deleteConfirmBtns}>
                              <button
                                className={styles.deleteCancelBtn}
                                onClick={() => { setShowDeleteConfirm(false); setDeleteError(''); }}
                                disabled={deleteLoading}
                              >
                                Cancel
                              </button>
                              <button
                                className={styles.deleteConfirmBtn}
                                onClick={handleDeleteCard}
                                disabled={deleteLoading}
                              >
                                {deleteLoading && <span className={styles.btnSpinner}/>}
                                Yes, Delete
                              </button>
                            </div>
                            {deleteError && <div className={styles.errorBanner}>{deleteError}</div>}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Card details grid */}
                    <div className={styles.detailsSection}>
                      <h2 className={styles.detailsSectionTitle}>{'Card Details'}</h2>
                      <div className={styles.detailsGrid}>
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>{t('cardType')}</span>
                          <span className={styles.detailValue}>{card.cardType || 'N/A'}</span>
                        </div>
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>{t('balance')}</span>
                          <span className={styles.detailValue}>
                            {card.account?.balance != null
                              ? `${card.account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${card.account.currency || 'DH'}`
                              : 'N/A'}
                          </span>
                        </div>
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>IBAN</span>
                          <span className={`${styles.detailValue} ${styles.mono}`}>{card.account?.iban || 'N/A'}</span>
                        </div>
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>Card Product</span>
                          <span className={styles.detailValue}>{(card.cardProduct || '').replace(/_/g, ' ')}</span>
                        </div>
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>{t('contactless')}</span>
                          <span className={styles.detailValue}>{card.isContactless ? 'Yes' : 'No'}</span>
                        </div>
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>{t('expiryDate')}</span>
                          <span className={styles.detailValue}>{card.expiryDate || 'N/A'}</span>
                        </div>
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>{t('activationDate')}</span>
                          <span className={styles.detailValue}>{card.activationDate || 'Not activated yet'}</span>
                        </div>
                        {isBlocked && (
                          <div className={styles.detailItem}>
                            <span className={styles.detailLabel}>Block Reason</span>
                            <span className={`${styles.detailValue} ${styles.blocked}`}>{card.blockReason || 'N/A'}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}

      </main>

      {/* ── Card Details Modal ── */}
      {modalCard && (() => {
        const mc   = customerCards.find(c => c.cardNumber === modalCard);
        const mcd  = allCardDetails[modalCard];
        if (!mc) return null;
        return (
          <div className={styles.modalOverlay} onClick={() => setModalCard(null)}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <span className={styles.modalTitle}>Card Details</span>
                <button className={styles.modalClose} onClick={() => setModalCard(null)} aria-label="Close">✕</button>
              </div>

              {/* Visual card */}
              <div
                className={`${styles.miniCard} ${styles.modalMiniCard} ${mc.status === 'BLOCKED' ? styles.miniCardBlocked : ''}`}
                style={{ background: cardGradient(mc.cardProduct) }}
              >
                <div className={styles.miniCardTop}>
                  <span className={styles.miniCardBank}>HPS</span>
                  <Chip/>
                </div>
                <div className={styles.miniCardPanRow}>
                  <span className={styles.miniCardPan}>
                    {revealedCards[mc.cardNumber] && mcd?.cardNumber ? formatPan(mcd.cardNumber) : mc.maskedPan}
                  </span>
                  <button
                    className={styles.miniCardEyeBtn}
                    onClick={e => toggleReveal(mc.cardNumber, e)}
                    aria-label="Toggle card number"
                  >
                    <EyeIcon open={!!revealedCards[mc.cardNumber]}/>
                  </button>
                </div>
                <div className={styles.miniCardBottom}>
                  <div>
                    <div className={styles.miniCardLabel}>Card Holder</div>
                    <div className={styles.miniCardValue}>{mc.cardHolderName}</div>
                  </div>
                  <div>
                    <div className={styles.miniCardLabel}>Expires</div>
                    <div className={styles.miniCardValue}>{mc.expiryDate}</div>
                  </div>
                  <NetworkLogo cardProduct={mc.cardProduct}/>
                </div>
              </div>

              {/* Details */}
              {mcd ? (
                <div className={styles.modalDetails}>
                  <div className={styles.modalDetailRow}>
                    <span className={styles.modalDetailLabel}>Status</span>
                    <span className={`${styles.statusBadge} ${styles[STATUS_CLASS[mcd.status] || 'statusInactive']}`}>
                      {STATUS_LABELS[mcd.status] || mcd.status}
                    </span>
                  </div>
                  <div className={styles.modalDetailRow}>
                    <span className={styles.modalDetailLabel}>Card Type</span>
                    <span className={styles.modalDetailValue}>{mcd.cardType}</span>
                  </div>
                  <div className={styles.modalDetailRow}>
                    <span className={styles.modalDetailLabel}>Product</span>
                    <span className={styles.modalDetailValue}>{(mcd.cardProduct || '').replace(/_/g, ' ')}</span>
                  </div>
                  <div className={styles.modalDetailRow}>
                    <span className={styles.modalDetailLabel}>Balance</span>
                    <span className={styles.modalDetailValue}>
                      {mcd.account?.balance != null
                        ? `${mcd.account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${mcd.account.currency || 'DH'}`
                        : 'N/A'}
                    </span>
                  </div>
                  <div className={styles.modalDetailRow}>
                    <span className={styles.modalDetailLabel}>IBAN</span>
                    <span className={`${styles.modalDetailValue} ${styles.mono}`}>{mcd.account?.iban || 'N/A'}</span>
                  </div>
                  <div className={styles.modalDetailRow}>
                    <span className={styles.modalDetailLabel}>Contactless</span>
                    <span className={styles.modalDetailValue}>{mcd.isContactless ? 'Yes' : 'No'}</span>
                  </div>
                  {mcd.isBlocked && (
                    <div className={styles.modalDetailRow}>
                      <span className={styles.modalDetailLabel}>Block Reason</span>
                      <span className={`${styles.modalDetailValue} ${styles.blocked}`}>{mcd.blockReason || 'N/A'}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className={styles.loadingWrap}><div className={styles.spinner}/><span>Loading…</span></div>
              )}
            </div>
          </div>
        );
      })()}

    </div>
  );
}
