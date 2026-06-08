const db = require('../data/database');

function generateCardNumber() {
  let n = '4532';
  for (let i = 0; i < 12; i++) n += Math.floor(Math.random() * 10);
  return n;
}

function maskCardNumber(cardNumber) {
  return `${cardNumber.slice(0, 4)}-****-****-${cardNumber.slice(-4)}`;
}

function generateCVV() {
  return Math.floor(100 + Math.random() * 900).toString();
}

function getExpiryDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String((date.getFullYear() + 3) % 100).padStart(2, '0');
  return `${month}/${year}`;
}

function generateIBAN() {
  let account = '';
  for (let i = 0; i < 18; i++) account += Math.floor(Math.random() * 10);
  return `FR7630001${account}`;
}

const createCustomer = (req, res) => {
  const { requestInfo, firstName, lastName, email, dateOfBirth, phone, nationality,
          demographicInfo, primaryAddress, secondaryAddress, cardProduct } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (!firstName || !lastName || !email) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'firstName, lastName, and email are required',
        timestamp: new Date().toISOString()
      }
    });
  }

  const existing = db.prepare('SELECT customerId FROM customers WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'DUPLICATE_EMAIL',
        errorDescription: 'Email already exists',
        timestamp: new Date().toISOString()
      }
    });
  }

  const { count: custCount } = db.prepare('SELECT COUNT(*) as count FROM customers').get();
  const customerId = `CUST${String(custCount + 100).slice(-3)}`;
  const clientCode = demographicInfo?.clientCode || `CLI${String(custCount + 100).slice(-3)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO customers (customerId, clientCode, username, password, firstName, lastName, email,
      dateOfBirth, phone, nationality, status, createdDate, lastLoginDate, demographicInfo,
      primaryAddress, secondaryAddress)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    customerId, clientCode, email, 'password123',
    firstName, lastName, email,
    dateOfBirth || null, phone || null, nationality || 'FR',
    'ACTIVE', now, now,
    JSON.stringify(demographicInfo || {}),
    JSON.stringify(primaryAddress || {}),
    JSON.stringify(secondaryAddress || [])
  );

  const { count: cardCount } = db.prepare('SELECT COUNT(*) as count FROM cards').get();
  const cardId = `CARD${String(cardCount + 100).slice(-3)}`;
  const cardNumber = generateCardNumber();
  const maskedPan = maskCardNumber(cardNumber);
  const iban = generateIBAN();

  db.prepare(`
    INSERT INTO cards (cardId, customerId, cardNumber, maskedPan, cardHolderName, cardType,
      cardProduct, status, isBlocked, blockType, blockReason, isContactless, expiryDate,
      activationDate, cvv, accountNumber, accountIban, accountHolder, bankCode, balance, currency)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    cardId, customerId, cardNumber, maskedPan,
    `${firstName.toUpperCase()} ${lastName.toUpperCase()}`,
    null, cardProduct || 'VISA_DEBIT',
    'INACTIVE', 0, null, null, 1,
    getExpiryDate(), null, generateCVV(),
    iban, iban,
    `${firstName} ${lastName}`,
    '30001', 0.00, 'EUR'
  );

  res.status(201).json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: requestInfo.requestUID,
      timestamp: new Date().toISOString()
    },
    customerId,
    cardNumber,
    maskedPan,
    message: 'Customer created successfully with card'
  });
};

const getCustomerCards = (req, res) => {
  const { customerId } = req.params;

  const customer = db.prepare('SELECT customerId FROM customers WHERE customerId = ?').get(customerId);
  if (!customer) {
    return res.status(404).json({ status: 'ERROR', message: 'Customer not found' });
  }

  const cards = db
    .prepare('SELECT cardId, cardNumber, maskedPan, cardHolderName, status, cardProduct, expiryDate FROM cards WHERE customerId = ?')
    .all(customerId);

  res.json({
    responseInfo: {
      resultID: 'ProceedWithSuccess',
      errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: null,
      timestamp: new Date().toISOString()
    },
    customerId,
    cards
  });
};

// GET /customers/:customerId/profile
const getProfile = (req, res) => {
  const { customerId } = req.params;
  const customer = db.prepare('SELECT * FROM customers WHERE customerId = ?').get(customerId);
  if (!customer) return res.status(404).json({ status: 'ERROR', message: 'Customer not found' });

  const demo    = JSON.parse(customer.demographicInfo  || '{}');
  const address = JSON.parse(customer.primaryAddress   || '{}');

  res.json({
    customerId: customer.customerId,
    firstName:  customer.firstName,
    lastName:   customer.lastName,
    email:      customer.email,
    phone:      customer.phone || '',
    languageCode: demo.languageCode || 'FR',
    primaryAddress: address
  });
};

// PATCH /customers/profile
const updateProfile = (req, res) => {
  const { requestInfo, phone, primaryAddress, languageCode } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  const customerId = requestInfo.userID;
  const customer   = db.prepare('SELECT * FROM customers WHERE customerId = ?').get(customerId);
  if (!customer) {
    return res.status(404).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'CUSTOMER_NOT_FOUND',
        errorDescription: 'Customer not found',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (phone !== undefined) {
    db.prepare('UPDATE customers SET phone = ? WHERE customerId = ?').run(phone || null, customerId);
  }

  if (primaryAddress !== undefined) {
    const current = JSON.parse(customer.primaryAddress || '{}');
    db.prepare('UPDATE customers SET primaryAddress = ? WHERE customerId = ?')
      .run(JSON.stringify({ ...current, ...primaryAddress }), customerId);
  }

  if (languageCode !== undefined) {
    const demo = JSON.parse(customer.demographicInfo || '{}');
    demo.languageCode = languageCode;
    db.prepare('UPDATE customers SET demographicInfo = ? WHERE customerId = ?')
      .run(JSON.stringify(demo), customerId);
  }

  const updated    = db.prepare('SELECT * FROM customers WHERE customerId = ?').get(customerId);
  const updatedAddr = JSON.parse(updated.primaryAddress || '{}');
  const updatedDemo = JSON.parse(updated.demographicInfo || '{}');

  res.json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: requestInfo.requestUID,
      timestamp: new Date().toISOString()
    },
    customerId,
    phone:          updated.phone || '',
    languageCode:   updatedDemo.languageCode || 'FR',
    primaryAddress: updatedAddr,
    message: 'Profile updated successfully'
  });
};

module.exports = { createCustomer, getCustomerCards, getProfile, updateProfile };
