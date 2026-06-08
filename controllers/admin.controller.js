const db = require('../data/database');

// POST /admin/login
const adminLogin = (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ status: 'ERROR', message: 'Email and password are required' });

  const admin = db.prepare("SELECT * FROM customers WHERE email = ? AND password = ? AND role = 'ADMIN'").get(email, password);
  if (!admin)
    return res.status(401).json({ status: 'ERROR', message: 'Invalid admin credentials' });

  db.prepare('UPDATE customers SET lastLoginDate = ? WHERE customerId = ?').run(new Date().toISOString(), admin.customerId);

  res.json({
    status: 'SUCCESS',
    token: `admin-token-${admin.customerId}-${Date.now()}`,
    customerId: admin.customerId,
    firstName: admin.firstName,
    lastName: admin.lastName,
    role: 'ADMIN'
  });
};

// GET /admin/stats
const getStats = (req, res) => {
  const { count: totalCustomers }    = db.prepare("SELECT COUNT(*) as count FROM customers WHERE role != 'ADMIN'").get();
  const { count: totalCards }        = db.prepare('SELECT COUNT(*) as count FROM cards').get();
  const { count: totalActiveCards }  = db.prepare("SELECT COUNT(*) as count FROM cards WHERE status = 'ACTIVE'").get();
  const { count: totalBlockedCards } = db.prepare("SELECT COUNT(*) as count FROM cards WHERE status = 'BLOCKED'").get();
  const { count: totalInactiveCards }= db.prepare("SELECT COUNT(*) as count FROM cards WHERE status = 'INACTIVE'").get();
  const { count: totalTransactions } = db.prepare('SELECT COUNT(*) as count FROM transactions').get();
  const { count: pendingUsers }      = db.prepare("SELECT COUNT(*) as count FROM customers WHERE status = 'PENDING'").get();

  res.json({ totalCustomers, totalCards, totalActiveCards, totalBlockedCards, totalInactiveCards, totalTransactions, pendingUsers });
};

// GET /admin/stats/charts
const getStatsCharts = (req, res) => {
  const txns = db.prepare('SELECT transactionDate FROM transactions').all();
  const transactionsByMonth = {};
  for (const t of txns) {
    const month = String(t.transactionDate).slice(0, 7);
    transactionsByMonth[month] = (transactionsByMonth[month] || 0) + 1;
  }

  const cards = db.prepare('SELECT cardType, status FROM cards').all();
  const cardsByType = {}, cardsByStatus = {};
  for (const c of cards) {
    cardsByType[c.cardType]     = (cardsByType[c.cardType]     || 0) + 1;
    cardsByStatus[c.status]     = (cardsByStatus[c.status]     || 0) + 1;
  }

  res.json({ transactionsByMonth, cardsByType, cardsByStatus });
};

// GET /admin/customers
const getCustomers = (req, res) => {
  const customers = db.prepare(`
    SELECT c.customerId, c.firstName, c.lastName, c.email, c.status, c.createdDate,
           COUNT(ca.cardId) as totalCards
    FROM customers c
    LEFT JOIN cards ca ON c.customerId = ca.customerId
    WHERE c.role != 'ADMIN'
    GROUP BY c.customerId
    ORDER BY c.createdDate DESC
  `).all();
  res.json({ customers });
};

// GET /admin/customers/:customerId/cards
const getCustomerCards = (req, res) => {
  const { customerId } = req.params;
  if (!db.prepare('SELECT customerId FROM customers WHERE customerId = ?').get(customerId))
    return res.status(404).json({ status: 'ERROR', message: 'Customer not found' });

  const cards = db.prepare(
    'SELECT cardId, maskedPan, cardProduct, cardType, status, balance, currency, expiryDate, cardHolderName FROM cards WHERE customerId = ?'
  ).all(customerId);
  res.json({ customerId, cards });
};

// GET /admin/cards
const getCards = (req, res) => {
  const cards = db.prepare(`
    SELECT ca.cardId, ca.maskedPan, ca.cardProduct, ca.cardType, ca.status,
           ca.customerId, ca.cardHolderName, ca.balance, ca.currency,
           c.firstName || ' ' || c.lastName as customerName
    FROM cards ca
    LEFT JOIN customers c ON ca.customerId = c.customerId
    ORDER BY ca.cardId
  `).all();
  res.json({ cards });
};

// POST /admin/cards/action  (BLOCK / UNBLOCK)
const cardAction = (req, res) => {
  const { cardId, action } = req.body;
  if (!cardId || !action)
    return res.status(400).json({ status: 'ERROR', message: 'cardId and action are required' });

  const card = db.prepare('SELECT * FROM cards WHERE cardId = ?').get(cardId);
  if (!card) return res.status(404).json({ status: 'ERROR', message: 'Card not found' });

  const act = action.toUpperCase();
  if (!['BLOCK', 'UNBLOCK'].includes(act))
    return res.status(400).json({ status: 'ERROR', message: 'Action must be BLOCK or UNBLOCK' });

  if (act === 'BLOCK') {
    db.prepare("UPDATE cards SET status = 'BLOCKED', isBlocked = 1, blockReason = 'FRAUD' WHERE cardId = ?").run(cardId);
  } else {
    db.prepare("UPDATE cards SET status = 'ACTIVE', isBlocked = 0, blockReason = NULL WHERE cardId = ?").run(cardId);
  }

  const updated = db.prepare('SELECT cardId, status, isBlocked, maskedPan FROM cards WHERE cardId = ?').get(cardId);
  res.json({ status: 'SUCCESS', card: { ...updated, isBlocked: Boolean(updated.isBlocked) } });
};

// GET /admin/transactions
const getTransactions = (req, res) => {
  const { limit = 50, page = 1, cardId, customerId } = req.query;

  let sql = `
    SELECT t.transactionId, t.customerId,
           c.firstName || ' ' || c.lastName as customerName,
           t.cardId, ca.maskedPan, t.amount, t.currency, t.type,
           t.description, t.transactionDate, t.category, t.status
    FROM transactions t
    JOIN customers c  ON t.customerId = c.customerId
    JOIN cards ca     ON t.cardId = ca.cardId
    WHERE 1=1
  `;
  const params = [];
  if (cardId)     { sql += ' AND t.cardId = ?';     params.push(cardId); }
  if (customerId) { sql += ' AND t.customerId = ?'; params.push(customerId); }
  sql += ' ORDER BY t.transactionDate DESC';

  const all    = db.prepare(sql).all(...params);
  const total  = all.length;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  res.json({
    transactions: all.slice(offset, offset + parseInt(limit)),
    total, page: parseInt(page), limit: parseInt(limit),
    totalPages: Math.ceil(total / parseInt(limit))
  });
};

// GET /admin/recent-activity
const getRecentActivity = (req, res) => {
  const activity = db.prepare(`
    SELECT t.transactionId, c.firstName || ' ' || c.lastName as customerName,
           t.amount, t.currency, t.transactionDate, t.type, t.description
    FROM transactions t
    JOIN customers c ON t.customerId = c.customerId
    ORDER BY t.transactionDate DESC
    LIMIT 5
  `).all();
  res.json({ activity });
};

// POST /admin/users/approve
const approveUser = (req, res) => {
  const { customerId } = req.body;
  if (!customerId) return res.status(400).json({ status: 'ERROR', message: 'customerId is required' });

  const customer = db.prepare('SELECT * FROM customers WHERE customerId = ?').get(customerId);
  if (!customer)               return res.status(404).json({ status: 'ERROR', message: 'Customer not found' });
  if (customer.status === 'ACTIVE') return res.status(400).json({ status: 'ERROR', message: 'Customer is already active' });

  db.prepare('UPDATE customers SET status = ? WHERE customerId = ?').run('ACTIVE', customerId);
  res.json({ status: 'SUCCESS', message: 'Customer approved successfully', customerId });
};

// POST /admin/users/delete
const deleteUser = (req, res) => {
  const { customerId } = req.body;
  if (!customerId) return res.status(400).json({ status: 'ERROR', message: 'customerId is required' });

  const customer = db.prepare('SELECT * FROM customers WHERE customerId = ?').get(customerId);
  if (!customer) return res.status(404).json({ status: 'ERROR', message: 'Customer not found' });

  const cards = db.prepare('SELECT * FROM cards WHERE customerId = ?').all(customerId);
  if (cards.length > 0) {
    if (cards.some(c => c.balance > 0))
      return res.status(400).json({ status: 'ERROR', message: 'Cannot delete customer with cards that have remaining balance' });
    if (cards.some(c => c.status === 'ACTIVE' || c.status === 'INACTIVE'))
      return res.status(400).json({ status: 'ERROR', message: 'Cannot delete customer with active or inactive cards. All cards must be cancelled first.' });
  }

  for (const c of cards) db.prepare('DELETE FROM transactions WHERE cardId = ?').run(c.cardId);
  db.prepare('DELETE FROM cards WHERE customerId = ?').run(customerId);
  db.prepare('DELETE FROM customers WHERE customerId = ?').run(customerId);

  res.json({ status: 'SUCCESS', message: 'Customer deleted successfully' });
};

// POST /admin/users/add
const addUser = (req, res) => {
  const { firstName, lastName, email, password } = req.body;
  if (!firstName || !lastName || !email || !password)
    return res.status(400).json({ status: 'ERROR', message: 'firstName, lastName, email, and password are required' });

  if (db.prepare('SELECT customerId FROM customers WHERE email = ?').get(email))
    return res.status(409).json({ status: 'ERROR', message: 'Email already registered' });

  const { count } = db.prepare('SELECT COUNT(*) as count FROM customers').get();
  const customerId = `CUST${String(count + 100).slice(-3)}`;
  const clientCode = `CLI${String(count + 100).slice(-3)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO customers (customerId, clientCode, username, password, firstName, lastName, email,
      dateOfBirth, phone, nationality, role, status, createdDate, lastLoginDate, demographicInfo,
      primaryAddress, secondaryAddress)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    customerId, clientCode, email, password,
    firstName, lastName, email,
    null, null, 'MA',
    'USER', 'ACTIVE', now, now,
    JSON.stringify({ firstName, familyName: lastName, email }),
    JSON.stringify({}), '[]'
  );

  res.status(201).json({ status: 'SUCCESS', message: 'Customer created successfully', customerId });
};

// POST /admin/settings/password
const changePassword = (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword)
    return res.status(400).json({ status: 'ERROR', message: 'currentPassword and newPassword are required' });

  const admin = db.prepare("SELECT * FROM customers WHERE role = 'ADMIN' AND password = ?").get(currentPassword);
  if (!admin)
    return res.status(401).json({ status: 'ERROR', message: 'Current password is incorrect' });

  db.prepare('UPDATE customers SET password = ? WHERE customerId = ?').run(newPassword, admin.customerId);
  res.json({ status: 'SUCCESS', message: 'Password updated successfully' });
};

module.exports = {
  adminLogin, getStats, getStatsCharts, getCustomers, getCustomerCards,
  getCards, cardAction, getTransactions, getRecentActivity,
  approveUser, deleteUser, addUser, changePassword
};
