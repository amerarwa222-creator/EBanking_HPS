const db = require('../data/database');

const register = (req, res) => {
  const { requestInfo, customerDetails, primaryAddress, secondaryAddress, email, password, firstName, lastName } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  const demographicInfo = customerDetails?.demographicInfo || {};
  const resolvedFirstName = demographicInfo.firstName || customerDetails?.firstName || firstName || null;
  const resolvedLastName = demographicInfo.familyName || customerDetails?.lastName || lastName || null;
  const resolvedEmail = demographicInfo.email || customerDetails?.email || email || null;
  const resolvedPhone = demographicInfo.phone1 || customerDetails?.phone || null;

  if (!resolvedEmail || !resolvedFirstName || !resolvedLastName) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Email, firstName, and lastName are required',
        timestamp: new Date().toISOString()
      }
    });
  }

  const existing = db.prepare('SELECT customerId FROM customers WHERE email = ?').get(resolvedEmail);
  if (existing) {
    return res.status(409).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'DUPLICATE_EMAIL',
        errorDescription: 'Email already registered',
        timestamp: new Date().toISOString()
      }
    });
  }

  const { count } = db.prepare('SELECT COUNT(*) as count FROM customers').get();
  const customerId = `CUST${String(count + 100).slice(-3)}`;
  const clientCode = demographicInfo.clientCode || `CLI${String(count + 100).slice(-3)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO customers (customerId, clientCode, username, password, firstName, lastName, email,
      dateOfBirth, phone, nationality, role, status, createdDate, lastLoginDate, demographicInfo,
      primaryAddress, secondaryAddress)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    customerId, clientCode, resolvedEmail,
    customerDetails?.password || password || null,
    resolvedFirstName, resolvedLastName, resolvedEmail,
    customerDetails?.dateOfBirth || null,
    resolvedPhone, customerDetails?.nationality || 'FR',
    'USER', 'PENDING', now, now,
    JSON.stringify({
      clientCode,
      bankCode: demographicInfo.bankCode || '30001',
      familyStatus: demographicInfo.familyStatus || 'Single',
      gender: demographicInfo.gender || 'M',
      birthDate: demographicInfo.birthDate || customerDetails?.dateOfBirth || null,
      birthCountry: demographicInfo.birthCountry || 'FR',
      birthCity: demographicInfo.birthCity || null,
      languageCode: demographicInfo.languageCode || 'FR',
      titleCode: demographicInfo.titleCode || 'MR',
      familyName: resolvedLastName,
      firstName: resolvedFirstName,
      phone1: resolvedPhone,
      email: resolvedEmail
    }),
    JSON.stringify(primaryAddress || customerDetails?.primaryAddress || {}),
    JSON.stringify(secondaryAddress || customerDetails?.secondaryAddress || [])
  );

  res.status(201).json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: requestInfo.requestUID,
      timestamp: new Date().toISOString()
    },
    customerId,
    username: resolvedEmail,
    message: 'User registered successfully'
  });
};

const login = (req, res) => {
  const { requestInfo, email, password } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  const customer = db.prepare('SELECT * FROM customers WHERE email = ? AND password = ?').get(email, password);
  if (!customer) {
    return res.status(401).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_CREDENTIALS',
        errorDescription: 'Invalid email or password',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (customer.status === 'PENDING') {
    return res.status(403).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'ACCOUNT_PENDING',
        errorDescription: 'Account pending admin approval. Please wait for activation.',
        timestamp: new Date().toISOString()
      }
    });
  }

  db.prepare('UPDATE customers SET lastLoginDate = ? WHERE customerId = ?')
    .run(new Date().toISOString(), customer.customerId);

  const token = `bearer-token-${customer.customerId}-${Date.now()}`;

  res.json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: requestInfo.requestUID,
      timestamp: new Date().toISOString()
    },
    customerId: customer.customerId,
    token,
    username: customer.username,
    firstName: customer.firstName,
    lastName: customer.lastName,
    role: customer.role || 'USER'
  });
};

module.exports = { register, login };
