import { useState } from 'react';
import { changeAdminPassword } from '../../services/api';
import AdminSidebar from './AdminSidebar';
import styles from './AdminLayout.module.css';

export default function AdminSettingsPage({ admin, onAdminLogout }) {
  const [form,    setForm]    = useState({ current: '', next: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');

  function set(field) { return e => setForm(f => ({ ...f, [field]: e.target.value })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (form.next !== form.confirm) { setError('New passwords do not match'); return; }
    if (form.next.length < 6)       { setError('New password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await changeAdminPassword(form.current, form.next);
      setSuccess('Password updated successfully');
      setForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.shell}>
      <AdminSidebar admin={admin} onAdminLogout={onAdminLogout}/>

      <main className={styles.main}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Settings</h1>
          <p className={styles.pageSubtitle}>Manage your admin account</p>
        </div>

        <div style={{ background:'#fff', borderRadius:14, boxShadow:'0 2px 10px rgba(0,0,0,0.05)', padding:32, maxWidth:440 }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#111827', marginBottom:20 }}>Change Password</h2>

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {[
              { key:'current', label:'Current Password' },
              { key:'next',    label:'New Password' },
              { key:'confirm', label:'Confirm New Password' },
            ].map(({ key, label }) => (
              <div key={key} className={styles.modalField}>
                <label className={styles.modalLabel}>{label}</label>
                <input
                  type="password"
                  className={styles.modalInput}
                  value={form[key]}
                  onChange={set(key)}
                  required
                  autoComplete={key === 'current' ? 'current-password' : 'new-password'}
                />
              </div>
            ))}

            {error   && <div className={styles.modalError}>{error}</div>}
            {success && <div style={{ fontSize:13, color:'#16a34a', fontWeight:500 }}>{success}</div>}

            <button
              type="submit"
              className={styles.addBtn}
              disabled={loading}
              style={{ alignSelf:'flex-start', marginTop:4 }}
            >
              {loading ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
