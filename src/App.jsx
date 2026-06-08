import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import CardDetailsPage from './pages/CardDetailsPage';
import TransactionsPage from './pages/TransactionsPage';
import DashboardPage from './pages/DashboardPage';
import CreateCardPage from './pages/CreateCardPage';
import RegisterPage from './pages/RegisterPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminCardsPage from './pages/admin/AdminCardsPage';
import AdminTransactionsPage from './pages/admin/AdminTransactionsPage';
import SettingsPage from './pages/SettingsPage';
import './App.css';

const STORAGE_KEY       = 'ebanking_user';
const ADMIN_STORAGE_KEY = 'ebanking_admin';

export default function App() {
  const [user, setUser] = useState(() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : null; } catch { return null; }
  });
  const [admin, setAdmin] = useState(() => {
    try { const s = localStorage.getItem(ADMIN_STORAGE_KEY); return s ? JSON.parse(s) : null; } catch { return null; }
  });

  // Handles both regular users and admin logins via the main login page
  function handleLoginSuccess(data) {
    if (data.role === 'ADMIN') {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(data));
      setAdmin(data);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setUser(data);
    }
  }

  function handleLogout() {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }

  function handleAdminLogin(data) {
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(data));
    setAdmin(data);
  }

  function handleAdminLogout() {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    setAdmin(null);
  }

  const loginPage = (
    user  ? <Navigate to="/cards" replace /> :
    admin ? <Navigate to="/admin/dashboard" replace /> :
    <LoginPage onLoginSuccess={handleLoginSuccess} />
  );

  return (
    <Routes>
      {/* Customer routes */}
      <Route path="/"             element={loginPage} />
      <Route path="/cards"        element={user ? <CardDetailsPage user={user} onLogout={handleLogout}/> : <Navigate to="/" replace/>} />
      <Route path="/transactions" element={user ? <TransactionsPage user={user} onLogout={handleLogout}/> : <Navigate to="/" replace/>} />
      <Route path="/dashboard"    element={user ? <DashboardPage user={user} onLogout={handleLogout}/> : <Navigate to="/" replace/>} />
      <Route path="/create-card"  element={user ? <CreateCardPage user={user} onLogout={handleLogout}/> : <Navigate to="/" replace/>} />
      <Route path="/settings"     element={user ? <SettingsPage user={user} onLogout={handleLogout}/> : <Navigate to="/" replace/>} />
      <Route path="/register"     element={user ? <Navigate to="/cards" replace/> : <RegisterPage/>} />

      {/* Admin routes */}
      <Route path="/admin"               element={<Navigate to="/admin/login" replace/>} />
      <Route path="/admin/login"         element={admin ? <Navigate to="/admin/dashboard" replace/> : <AdminLoginPage onAdminLogin={handleAdminLogin}/>} />
      <Route path="/admin/dashboard"     element={admin ? <AdminDashboardPage admin={admin} onAdminLogout={handleAdminLogout}/> : <Navigate to="/admin/login" replace/>} />
      <Route path="/admin/customers"     element={admin ? <AdminCustomersPage admin={admin} onAdminLogout={handleAdminLogout}/> : <Navigate to="/admin/login" replace/>} />
      <Route path="/admin/cards"         element={admin ? <AdminCardsPage admin={admin} onAdminLogout={handleAdminLogout}/> : <Navigate to="/admin/login" replace/>} />
      <Route path="/admin/transactions"  element={admin ? <AdminTransactionsPage admin={admin} onAdminLogout={handleAdminLogout}/> : <Navigate to="/admin/login" replace/>} />

      <Route path="*" element={<Navigate to="/" replace/>} />
    </Routes>
  );
}
