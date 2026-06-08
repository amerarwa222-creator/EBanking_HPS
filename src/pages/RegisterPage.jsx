import { useState } from 'react';
import { Link } from 'react-router-dom';
import { register } from '../services/api';
import styles from './RegisterPage.module.css';

export default function RegisterPage() {
  const [form, setForm] = useState({
    titleCode: 'MR', firstName: '', familyName: '', email: '',
    password: '', phone: '', birthDate: '', birthCity: '',
    birthCountry: 'MA', gender: 'M', familyStatus: 'Single',
    languageCode: 'FR', clientCode: '',
    addressLine1: '', zipCode: '', cityCode: '', countryCode: 'MA',
  });

  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [success,     setSuccess]     = useState(false);

  function set(field) {
    return e => {
      setForm(f => ({ ...f, [field]: e.target.value }));
      if (fieldErrors[field]) setFieldErrors(prev => ({ ...prev, [field]: '' }));
    };
  }

  function validate() {
    const errs = {};
    if (!form.firstName.trim())  errs.firstName  = 'This field is required';
    if (!form.familyName.trim()) errs.familyName = 'This field is required';
    if (!form.email.trim()) {
      errs.email = 'This field is required';
    } else if (!/^[^@]+@[^@]+\.[^@]+$/.test(form.email)) {
      errs.email = 'Please enter a valid email address';
    }
    if (!form.password) {
      errs.password = 'This field is required';
    } else if (form.password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }
    if (!form.phone.trim()) {
      errs.phone = 'This field is required';
    } else if (!/\d{6,}/.test(form.phone.replace(/[\s\-\+()]/g, ''))) {
      errs.phone = 'Phone must contain at least 6 digits';
    }
    if (!form.birthDate)         errs.birthDate    = 'This field is required';
    if (!form.birthCity.trim())  errs.birthCity    = 'This field is required';
    if (!form.birthCountry.trim()) errs.birthCountry = 'This field is required';
    if (!form.addressLine1.trim()) errs.addressLine1 = 'This field is required';
    if (!form.zipCode.trim())    errs.zipCode      = 'This field is required';
    if (!form.countryCode.trim()) errs.countryCode  = 'This field is required';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      await register({
        firstName: form.firstName,
        lastName:  form.familyName,
        email:     form.email,
        password:  form.password,
        customerDetails: {
          demographicInfo: {
            clientCode:   form.clientCode,
            familyStatus: form.familyStatus,
            gender:       form.gender,
            birthDate:    form.birthDate,
            birthCountry: form.birthCountry,
            birthCity:    form.birthCity,
            languageCode: form.languageCode,
            titleCode:    form.titleCode,
            familyName:   form.familyName,
            firstName:    form.firstName,
            phone1:       form.phone,
            email:        form.email,
          },
          primaryAddress: {
            street:     form.addressLine1,
            postalCode: form.zipCode,
            city:       form.cityCode,
            country:    form.countryCode,
          },
        },
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.successIcon}>✓</div>
          <h2 className={styles.successTitle}>Account created!</h2>
          <p className={styles.successMsg}>Your account is pending admin approval. You will be notified once activated.</p>
          <Link to="/" className={styles.signInBtn}>Back to Login</Link>
        </div>
      </div>
    );
  }

  const FE = ({ field }) => fieldErrors[field]
    ? <span className={styles.fieldError}>{fieldErrors[field]}</span>
    : null;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.logo}>
            <span style={{fontSize:24,fontWeight:800,letterSpacing:'-0.5px',color:'#1A1A1A'}}>
              <span style={{color:'#FF6B00'}}>HPS/</span>e-Banking
            </span>
          </div>
          <h1 className={styles.title}>Create Account</h1>
          <p className={styles.subtitle}>Fill in your details to register</p>
        </div>

        {error && <div className={styles.error} role="alert">{error}</div>}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Personal Information</h2>
            <div className={styles.grid}>

              <div className={styles.field}>
                <label className={styles.label}>Title <span className={styles.req}>*</span></label>
                <select className={styles.input} value={form.titleCode} onChange={set('titleCode')}>
                  <option value="MR">MR</option>
                  <option value="MS">MS</option>
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>First Name <span className={styles.req}>*</span></label>
                <input className={`${styles.input} ${fieldErrors.firstName ? styles.inputError : ''}`}
                  value={form.firstName} onChange={set('firstName')} placeholder="Amine"/>
                <FE field="firstName"/>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Family Name <span className={styles.req}>*</span></label>
                <input className={`${styles.input} ${fieldErrors.familyName ? styles.inputError : ''}`}
                  value={form.familyName} onChange={set('familyName')} placeholder="Benali"/>
                <FE field="familyName"/>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Email <span className={styles.req}>*</span></label>
                <input type="email" className={`${styles.input} ${fieldErrors.email ? styles.inputError : ''}`}
                  value={form.email} onChange={set('email')} placeholder="you@example.ma"/>
                <FE field="email"/>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Password <span className={styles.req}>*</span></label>
                <input type="password" className={`${styles.input} ${fieldErrors.password ? styles.inputError : ''}`}
                  value={form.password} onChange={set('password')} placeholder="Min 6 characters" autoComplete="new-password"/>
                <FE field="password"/>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Phone Number <span className={styles.req}>*</span></label>
                <input className={`${styles.input} ${fieldErrors.phone ? styles.inputError : ''}`}
                  value={form.phone} onChange={set('phone')} placeholder="+212661234567"/>
                <FE field="phone"/>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Date of Birth <span className={styles.req}>*</span></label>
                <input type="date" className={`${styles.input} ${fieldErrors.birthDate ? styles.inputError : ''}`}
                  value={form.birthDate} onChange={set('birthDate')}/>
                <FE field="birthDate"/>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Birth City <span className={styles.req}>*</span></label>
                <input className={`${styles.input} ${fieldErrors.birthCity ? styles.inputError : ''}`}
                  value={form.birthCity} onChange={set('birthCity')} placeholder="Casablanca"/>
                <FE field="birthCity"/>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Birth Country <span className={styles.req}>*</span></label>
                <input className={`${styles.input} ${fieldErrors.birthCountry ? styles.inputError : ''}`}
                  value={form.birthCountry} onChange={set('birthCountry')} placeholder="MA" maxLength={2}/>
                <FE field="birthCountry"/>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Gender <span className={styles.req}>*</span></label>
                <select className={styles.input} value={form.gender} onChange={set('gender')}>
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Family Status</label>
                <select className={styles.input} value={form.familyStatus} onChange={set('familyStatus')}>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Language</label>
                <select className={styles.input} value={form.languageCode} onChange={set('languageCode')}>
                  <option value="FR">Français</option>
                  <option value="EN">English</option>
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Client Code</label>
                <input className={styles.input} value={form.clientCode} onChange={set('clientCode')} placeholder="CLI001"/>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Address</h2>
            <div className={styles.grid}>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label className={styles.label}>Address Line 1 <span className={styles.req}>*</span></label>
                <input className={`${styles.input} ${fieldErrors.addressLine1 ? styles.inputError : ''}`}
                  value={form.addressLine1} onChange={set('addressLine1')} placeholder="123 Boulevard Zerktouni"/>
                <FE field="addressLine1"/>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Zip Code <span className={styles.req}>*</span></label>
                <input className={`${styles.input} ${fieldErrors.zipCode ? styles.inputError : ''}`}
                  value={form.zipCode} onChange={set('zipCode')} placeholder="20000"/>
                <FE field="zipCode"/>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>City</label>
                <input className={styles.input} value={form.cityCode} onChange={set('cityCode')} placeholder="Casablanca"/>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Country <span className={styles.req}>*</span></label>
                <input className={`${styles.input} ${fieldErrors.countryCode ? styles.inputError : ''}`}
                  value={form.countryCode} onChange={set('countryCode')} placeholder="MA" maxLength={2}/>
                <FE field="countryCode"/>
              </div>
            </div>
          </section>

          <button type="submit" className={styles.button} disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className={styles.loginLink}>
          Already have an account? <Link to="/" className={styles.loginAnchor}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
