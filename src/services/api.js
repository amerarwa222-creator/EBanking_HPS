const BASE_URL = 'http://localhost:3000';

function requestInfo(userID = 'FRONTEND') {
  return {
    requestUID: crypto.randomUUID(),
    requestDate: new Date().toISOString(),
    userID,
  };
}

export async function login(email, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestInfo: requestInfo('system'), email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.responseInfo?.errorDescription || 'Login failed');
  return data;
}

export async function getCustomerCards(customerId) {
  const res = await fetch(`${BASE_URL}/customers/${customerId}/cards`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load cards');
  return data;
}

export async function getCardInfo(cardNumber, userID) {
  const res = await fetch(`${BASE_URL}/cards/info`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestInfo: requestInfo(userID), cardNumber }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.responseInfo?.errorDescription || 'Card not found');
  return data;
}

export async function performCardAction(cardNumber, action, userID, reason) {
  const body = { requestInfo: requestInfo(userID), cardNumber, action };
  if (reason) body.reason = reason;
  const res = await fetch(`${BASE_URL}/cards/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.responseInfo?.errorDescription || 'Action failed');
  return data;
}

export async function createCardForCustomer(customerId, cardType, userID) {
  const res = await fetch(`${BASE_URL}/cards/create-for-customer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestInfo: requestInfo(userID), customerId, cardType }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.responseInfo?.errorDescription || 'Failed to create card');
  return data;
}

export async function createCard(payload, userID) {
  const res = await fetch(`${BASE_URL}/cards/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestInfo: requestInfo(userID), ...payload }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.responseInfo?.errorDescription || 'Failed to create card');
  return data;
}

export async function register(payload) {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestInfo: requestInfo('system'), ...payload }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.responseInfo?.errorDescription || 'Registration failed');
  return data;
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export async function getCustomerProfile(customerId) {
  const res = await fetch(`${BASE_URL}/customers/${customerId}/profile`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load profile');
  return data;
}

export async function updateCustomerProfile(userID, payload) {
  const res = await fetch(`${BASE_URL}/customers/profile`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestInfo: requestInfo(userID), ...payload }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.responseInfo?.errorDescription || data.message || 'Update failed');
  return data;
}

export async function getAdminStatsCharts() {
  const res = await fetch(`${BASE_URL}/admin/stats/charts`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load charts');
  return data;
}

export async function getAdminTransactions(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== '') q.set(k, v); });
  const res = await fetch(`${BASE_URL}/admin/transactions?${q}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load transactions');
  return data;
}

export async function getAdminRecentActivity() {
  const res = await fetch(`${BASE_URL}/admin/recent-activity`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load activity');
  return data;
}

export async function adminCardAction(cardId, action) {
  const res = await fetch(`${BASE_URL}/admin/cards/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cardId, action }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Action failed');
  return data;
}

export async function getAdminCustomerCards(customerId) {
  const res = await fetch(`${BASE_URL}/admin/customers/${customerId}/cards`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load cards');
  return data;
}

export async function changeAdminPassword(currentPassword, newPassword) {
  const res = await fetch(`${BASE_URL}/admin/settings/password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to change password');
  return data;
}

export async function adminLogin(email, password) {
  const res = await fetch(`${BASE_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Admin login failed');
  return data;
}

export async function getAdminStats() {
  const res = await fetch(`${BASE_URL}/admin/stats`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load stats');
  return data;
}

export async function getAdminCustomers() {
  const res = await fetch(`${BASE_URL}/admin/customers`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load customers');
  return data;
}

export async function getAdminCards() {
  const res = await fetch(`${BASE_URL}/admin/cards`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load cards');
  return data;
}

export async function approveUser(customerId) {
  const res = await fetch(`${BASE_URL}/admin/users/approve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to approve user');
  return data;
}

export async function deleteUser(customerId) {
  const res = await fetch(`${BASE_URL}/admin/users/delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete user');
  return data;
}

export async function addAdminUser(firstName, lastName, email, password) {
  const res = await fetch(`${BASE_URL}/admin/users/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName, lastName, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to add user');
  return data;
}

export async function deleteCard(cardNumber, userID) {
  const res = await fetch(`${BASE_URL}/cards/delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestInfo: requestInfo(userID), cardNumber }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.responseInfo?.errorDescription || 'Failed to delete card');
  return data;
}

export async function getCardTransactions(cardNumber, userID, options = {}) {
  const { startDate, endDate, page = 1, pageSize = 10 } = options;
  const res = await fetch(`${BASE_URL}/cards/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requestInfo: requestInfo(userID),
      cardNumber,
      startDate,
      endDate,
      page,
      pageSize,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.responseInfo?.errorDescription || 'Failed to load transactions');
  return data;
}
