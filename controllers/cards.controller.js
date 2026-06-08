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

function toDateStr(isoStr) {
  if (!isoStr) return null;
  return String(isoStr).slice(0, 10);
}

function round2(n) { return Math.round(n * 100) / 100; }

function computeAnalytics(transactions) {
  const debit = transactions.filter(t => t.type === 'DEBIT');
  const spendingByCategory      = {};
  const spendingByMerchant      = {};
  const monthlyExpenses         = {};
  const transactionsPerCategory = {};

  for (const t of debit) {
    const cat   = t.category || 'OTHER';
    const merch = t.merchant?.name || 'Unknown';
    const month = t.transactionDate.slice(0, 7);
    spendingByCategory[cat]      = round2((spendingByCategory[cat]      || 0) + t.amount);
    spendingByMerchant[merch]    = round2((spendingByMerchant[merch]    || 0) + t.amount);
    monthlyExpenses[month]       = round2((monthlyExpenses[month]       || 0) + t.amount);
    transactionsPerCategory[cat] = (transactionsPerCategory[cat] || 0) + 1;
  }

  const months = Object.keys(monthlyExpenses).sort();
  let currentVsPreviousMonth = null;
  if (months.length >= 2) {
    const cm = months[months.length - 1];
    const pm = months[months.length - 2];
    const ct = monthlyExpenses[cm];
    const pt = monthlyExpenses[pm];
    const pct = round2(((ct - pt) / pt) * 100);
    currentVsPreviousMonth = {
      currentMonth: cm, currentTotal: ct,
      previousMonth: pm, previousTotal: pt,
      percentageChange: pct,
      trend: pct > 0 ? 'UP' : pct < 0 ? 'DOWN' : 'NEUTRAL'
    };
  } else if (months.length === 1) {
    currentVsPreviousMonth = {
      currentMonth: months[0], currentTotal: monthlyExpenses[months[0]],
      previousMonth: null, previousTotal: null,
      percentageChange: null, trend: 'NEUTRAL'
    };
  }

  let topCategory = null;
  let topMerchant = null;
  for (const [k, v] of Object.entries(spendingByCategory)) {
    if (!topCategory || v > topCategory.total) topCategory = { category: k, total: v };
  }
  for (const [k, v] of Object.entries(spendingByMerchant)) {
    if (!topMerchant || v > topMerchant.total) topMerchant = { merchant: k, total: v };
  }

  let insightMessage = 'Not enough data to compare months';
  if (currentVsPreviousMonth?.percentageChange !== null && currentVsPreviousMonth?.percentageChange !== undefined) {
    const pct = Math.abs(currentVsPreviousMonth.percentageChange);
    const dir = currentVsPreviousMonth.trend === 'UP' ? 'increased' : 'decreased';
    insightMessage = `Spending ${dir} by ${pct}% compared to last month`;
  }

  return {
    spendingByCategory, spendingByMerchant, monthlyExpenses,
    currentVsPreviousMonth, topCategory, topMerchant,
    transactionsPerCategory, insightMessage
  };
}

// accountHolder removed per spec
function cardRowToAccount(row) {
  return {
    accountNumber: row.accountNumber,
    iban: row.accountIban,
    bankCode: row.bankCode,
    balance: row.balance,
    currency: row.currency
  };
}

// POST /cards/create — creates new customer + card from customerDetails.Demographicinf
const createCard = (req, res) => {
  const { requestInfo, customerDetails } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (!customerDetails) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing customerDetails',
        timestamp: new Date().toISOString()
      }
    });
  }

  // ── Path A: create card for an already-existing customer ─────────────────
  if (customerDetails.customerId) {
    const customer = db.prepare('SELECT * FROM customers WHERE customerId = ?').get(customerDetails.customerId);
    if (!customer) {
      return res.status(404).json({ status: 'ERROR', message: 'Customer not found' });
    }

    const cardTypeRaw = customerDetails.cardType;
    const normalizedCardType = cardTypeRaw ? String(cardTypeRaw).toUpperCase() : 'PHYSICAL';
    if (!['PHYSICAL', 'VIRTUAL', 'PREPAID'].includes(normalizedCardType)) {
      return res.status(400).json({ status: 'ERROR', message: 'Invalid cardType. Must be PHYSICAL, VIRTUAL or PREPAID' });
    }

    const { count: cCount } = db.prepare('SELECT COUNT(*) as count FROM cards').get();
    const cCardId   = `CARD${String(cCount + 100).slice(-3)}`;
    const cCardNum  = generateCardNumber();
    const cMasked   = maskCardNumber(cCardNum);
    const cIban     = generateIBAN();
    const cExpiry   = getExpiryDate();
    const cHolder   = `${customer.firstName.toUpperCase()} ${customer.lastName.toUpperCase()}`;

    db.prepare(`
      INSERT INTO cards (cardId, customerId, cardNumber, maskedPan, cardHolderName, cardType,
        cardProduct, status, isBlocked, blockType, blockReason, isContactless, expiryDate,
        activationDate, cvv, accountNumber, accountIban, accountHolder, bankCode, balance, currency)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      cCardId, customer.customerId, cCardNum, cMasked, cHolder,
      normalizedCardType, 'VISA_DEBIT', 'INACTIVE', 0, null, null, 1,
      cExpiry, null, generateCVV(),
      cIban, cIban, `${customer.firstName} ${customer.lastName}`,
      '30001', 0.00, 'EUR'
    );

    return res.status(201).json({
      responseInfo: {
        resultID: 'ProceedWithSuccess', errorCode: '00000',
        errorDescription: 'PROCESSED WITH SUCCESS',
        responseUID: requestInfo.requestUID,
        timestamp: new Date().toISOString()
      },
      cardNumber: cCardNum,
      maskedPan:  cMasked,
      cardHolderName: cHolder,
      cardType:   normalizedCardType,
      status:     'INACTIVE',
      cardProduct: 'VISA_DEBIT',
      expiryDate: cExpiry,
      currency:   'EUR',
      customerId: customer.customerId,
      cardId:     cCardId,
      message:    'Card created successfully'
    });
  }

  // ── Path B: create new customer + card from Demographicinf ───────────────
  if (!customerDetails.Demographicinf) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing customerDetails.Demographicinf or customerId',
        timestamp: new Date().toISOString()
      }
    });
  }

  const demo = customerDetails.Demographicinf;
  const addr = customerDetails.primaryAddress || {};

  // All Demographicinf fields are required
  const requiredDemoFields = [
    'clientCode', 'familyStatus', 'gender', 'birthDate', 'birthCountry',
    'birthCity', 'languageCode', 'titleCode', 'familyName', 'firstName',
    'account', 'phone1', 'email'
  ];
  for (const field of requiredDemoFields) {
    const val = demo[field];
    if (val === undefined || val === null || val === '') {
      return res.status(400).json({ status: 'ERROR', message: `Missing required field: ${field}` });
    }
  }

  // zipCode — required
  if (!addr.zipCode || String(addr.zipCode).trim() === '') {
    return res.status(400).json({ status: 'ERROR', message: 'Missing required field: zipCode' });
  }

  // birthDate — must match YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(demo.birthDate)) {
    return res.status(400).json({ status: 'ERROR', message: 'Invalid birthDate format. Use YYYY-MM-DD' });
  }

  // titleCode — MR or MS only (case-insensitive)
  if (!['MR', 'MS'].includes(String(demo.titleCode).toUpperCase())) {
    return res.status(400).json({ status: 'ERROR', message: 'Invalid titleCode. Must be MR or MS' });
  }

  // phone1.phoneNumber — digits only, at least 6
  const phoneNumber = demo.phone1?.phoneNumber;
  if (!phoneNumber || !/^\d{6,}$/.test(String(phoneNumber))) {
    return res.status(400).json({ status: 'ERROR', message: 'Invalid phone number. Must contain at least 6 digits' });
  }

  // email — must contain @ and a dot after @
  if (!/^[^@]+@[^@]+\.[^@]+$/.test(String(demo.email))) {
    return res.status(400).json({ status: 'ERROR', message: 'Invalid email format' });
  }

  // At least one address line must be filled
  if (!addr.addressLine1 && !addr.addressLine2 && !addr.addressLine3 && !addr.addressLine4) {
    return res.status(400).json({ status: 'ERROR', message: 'At least one address line is required' });
  }

  // cardType — optional, defaults to PHYSICAL
  const cardTypeRaw = customerDetails.cardType;
  const normalizedCardType = cardTypeRaw ? String(cardTypeRaw).toUpperCase() : 'PHYSICAL';
  if (!['PHYSICAL', 'VIRTUAL', 'PREPAID'].includes(normalizedCardType)) {
    return res.status(400).json({ status: 'ERROR', message: 'Invalid cardType. Must be PHYSICAL, VIRTUAL or PREPAID' });
  }

  // Duplicate email check — must come before INSERT to avoid UNIQUE constraint crash
  const existingCustomer = db.prepare('SELECT customerId FROM customers WHERE email = ?').get(String(demo.email));
  if (existingCustomer) {
    return res.status(409).json({ status: 'ERROR', message: 'Email already registered' });
  }

  // Create a new customer from Demographicinf
  const { count: custCount } = db.prepare('SELECT COUNT(*) as count FROM customers').get();
  const customerId = `CUST${String(custCount + 100).slice(-3)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO customers (customerId, clientCode, username, password, firstName, lastName, email,
      dateOfBirth, phone, nationality, status, createdDate, lastLoginDate, demographicInfo,
      primaryAddress, secondaryAddress)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    customerId, demo.clientCode, demo.email, 'password123',
    demo.firstName, demo.familyName, demo.email,
    demo.birthDate, String(demo.phone1.phoneNumber), demo.birthCountry,
    'ACTIVE', now, now,
    JSON.stringify(demo),
    JSON.stringify(addr),
    '[]'
  );

  const { count } = db.prepare('SELECT COUNT(*) as count FROM cards').get();
  const cardId = `CARD${String(count + 100).slice(-3)}`;
  const cardNumber = generateCardNumber();
  const maskedPan = maskCardNumber(cardNumber);
  const iban = generateIBAN();
  const cardHolderName = `${demo.firstName.toUpperCase()} ${demo.familyName.toUpperCase()}`;

  db.prepare(`
    INSERT INTO cards (cardId, customerId, cardNumber, maskedPan, cardHolderName, cardType,
      cardProduct, status, isBlocked, blockType, blockReason, isContactless, expiryDate,
      activationDate, cvv, accountNumber, accountIban, accountHolder, bankCode, balance, currency)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    cardId, customerId, cardNumber, maskedPan, cardHolderName,
    normalizedCardType, 'VISA_DEBIT', 'INACTIVE', 0, null, null, 1,
    getExpiryDate(), null, generateCVV(),
    iban, iban, `${demo.firstName} ${demo.familyName}`,
    '30001', 0.00, 'EUR'
  );

  res.status(201).json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: requestInfo.requestUID,
      timestamp: new Date().toISOString()
    },
    cardNumber,
    maskedPan,
    cardHolderName,
    cardType: normalizedCardType,
    status: 'INACTIVE',
    cardProduct: 'VISA_DEBIT',
    expiryDate: getExpiryDate(),
    currency: 'EUR',
    customerId,
    cardId,
    message: 'Card created successfully'
  });
};

// POST /cards/info — clientcode and accountHolder removed from response
const getCardInfo = (req, res) => {
  const { requestInfo, cardNumber } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (!cardNumber) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'cardNumber is required',
        timestamp: new Date().toISOString()
      }
    });
  }

  const card = db.prepare('SELECT * FROM cards WHERE cardNumber = ?').get(cardNumber);
  if (!card) {
    return res.status(404).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'CARD_NOT_FOUND',
        errorDescription: 'Card not found',
        timestamp: new Date().toISOString()
      }
    });
  }

  res.json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: requestInfo.requestUID,
      timestamp: new Date().toISOString()
    },
    cardId: card.cardId,
    customerId: card.customerId,
    cardNumber: card.cardNumber,
    maskedPan: card.maskedPan,
    cardHolderName: card.cardHolderName,
    status: card.status,
    isBlocked: Boolean(card.isBlocked),
    blockReason: card.blockReason,
    isContactless: Boolean(card.isContactless),
    cardType: card.cardType,
    cardProduct: card.cardProduct,
    expiryDate: card.expiryDate,
    activationDate: toDateStr(card.activationDate),
    account: cardRowToAccount(card)
  });
};

// POST /cards/transactions — cardId, mcc, balanceAfter removed; empty-range error added
const getCardTransactions = (req, res) => {
  const { requestInfo, cardNumber, startDate, endDate, page, pageSize } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (!cardNumber) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'cardNumber is required',
        timestamp: new Date().toISOString()
      }
    });
  }

  const card = db.prepare('SELECT cardId FROM cards WHERE cardNumber = ?').get(cardNumber);
  if (!card) {
    return res.status(404).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'CARD_NOT_FOUND',
        errorDescription: 'Card not found',
        timestamp: new Date().toISOString()
      }
    });
  }

  let cardTransactions = db
    .prepare('SELECT * FROM transactions WHERE cardId = ? ORDER BY transactionDate DESC')
    .all(card.cardId)
    .map(t => {
      const merchant = JSON.parse(t.merchant);
      delete merchant.mcc;
      return {
        transactionId: t.transactionId,
        customerId: t.customerId,
        amount: t.amount,
        currency: t.currency,
        type: t.type,
        status: t.status,
        description: t.description,
        merchant,
        transactionDate: toDateStr(t.transactionDate),
        postingDate: toDateStr(t.postingDate),
        category: t.category,
        reference: t.reference,
        fee: t.fee
      };
    });

  if (startDate && endDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      return res.status(400).json({ status: 'ERROR', message: 'Invalid date format. Use YYYY-MM-DD' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date(); today.setHours(23, 59, 59, 999);

    if (start > today || end > today) {
      return res.status(400).json({ status: 'ERROR', message: 'Date cannot be in the future' });
    }

    if (start > end) {
      return res.status(400).json({ status: 'ERROR', message: 'startDate must be before endDate' });
    }

    cardTransactions = cardTransactions.filter(t => {
      const d = new Date(t.transactionDate);
      return d >= start && d <= end;
    });
  }

  const analytics = computeAnalytics(cardTransactions);

  const currentPage = parseInt(page) || 1;
  const size = parseInt(pageSize) || 10;
  const totalTransactions = cardTransactions.length;
  const totalPages = Math.ceil(totalTransactions / size);
  const startIndex = (currentPage - 1) * size;
  const paginatedTransactions = cardTransactions.slice(startIndex, startIndex + size);

  res.json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: requestInfo.requestUID,
      timestamp: new Date().toISOString()
    },
    cardNumber,
    page: currentPage,
    pageSize: size,
    totalTransactions,
    totalPages,
    status: 'COMPLETED',
    transactions: paginatedTransactions,
    analytics
  });
};

// POST /cards/action — blockType removed; BLOCK requires FRAUD/LOST/STOLEN; action is case-insensitive
const performCardAction = (req, res) => {
  const { requestInfo, cardNumber, action, reason } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (requestInfo.institution !== undefined && !requestInfo.institution) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'institution field in requestInfo cannot be empty',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (!cardNumber || !action) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'cardNumber and action are required',
        timestamp: new Date().toISOString()
      }
    });
  }

  const normalizedAction = action.toUpperCase();
  const validActions = ['ACTIVATE', 'DEACTIVATE', 'BLOCK', 'UNBLOCK'];
  if (!validActions.includes(normalizedAction)) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: `Invalid action. Must be one of: ${validActions.join(', ')}`,
        timestamp: new Date().toISOString()
      }
    });
  }

  const card = db.prepare('SELECT * FROM cards WHERE cardNumber = ?').get(cardNumber);
  if (!card) {
    return res.status(404).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'CARD_NOT_FOUND',
        errorDescription: 'Card not found',
        timestamp: new Date().toISOString()
      }
    });
  }

  const previousStatus = card.status;
  let newStatus = card.status;
  let errorResponse = null;
  const normalizedReason = reason ? reason.toUpperCase() : null;

  switch (normalizedAction) {
    case 'ACTIVATE':
      if (card.status === 'ACTIVE') {
        errorResponse = { resultID: 'FAILED', errorCode: 'INVALID_ACTION', errorDescription: 'Card is already active', timestamp: new Date().toISOString() };
      } else {
        newStatus = 'ACTIVE';
        db.prepare('UPDATE cards SET status = ?, isBlocked = 0, blockType = NULL, blockReason = NULL, activationDate = ? WHERE cardNumber = ?')
          .run('ACTIVE', new Date().toISOString(), cardNumber);
      }
      break;

    case 'DEACTIVATE':
      if (card.status === 'INACTIVE') {
        errorResponse = { resultID: 'FAILED', errorCode: 'INVALID_ACTION', errorDescription: 'Card is already inactive', timestamp: new Date().toISOString() };
      } else {
        newStatus = 'INACTIVE';
        db.prepare('UPDATE cards SET status = ? WHERE cardNumber = ?').run('INACTIVE', cardNumber);
      }
      break;

    case 'BLOCK':
      if (!normalizedReason || !['FRAUD', 'LOST', 'STOLEN'].includes(normalizedReason)) {
        return res.status(400).json({ status: 'ERROR', message: 'Invalid reason. Must be FRAUD, LOST or STOLEN' });
      }
      if (card.isBlocked) {
        errorResponse = { resultID: 'FAILED', errorCode: 'INVALID_ACTION', errorDescription: 'Card is already blocked', timestamp: new Date().toISOString() };
      } else {
        newStatus = 'BLOCKED';
        db.prepare('UPDATE cards SET status = ?, isBlocked = 1, blockType = NULL, blockReason = ? WHERE cardNumber = ?')
          .run('BLOCKED', normalizedReason, cardNumber);
      }
      break;

    case 'UNBLOCK':
      if (!card.isBlocked) {
        errorResponse = { resultID: 'FAILED', errorCode: 'INVALID_ACTION', errorDescription: 'Card is not blocked', timestamp: new Date().toISOString() };
      } else {
        newStatus = 'ACTIVE';
        db.prepare('UPDATE cards SET status = ?, isBlocked = 0, blockType = NULL, blockReason = NULL WHERE cardNumber = ?')
          .run('ACTIVE', cardNumber);
      }
      break;
  }

  if (errorResponse) {
    return res.status(400).json({ responseInfo: errorResponse });
  }

  const actionLabels = { ACTIVATE: 'activated', DEACTIVATE: 'deactivated', BLOCK: 'blocked', UNBLOCK: 'unblocked' };
  const actionLabel = actionLabels[normalizedAction];

  res.json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: requestInfo.requestUID,
      timestamp: new Date().toISOString()
    },
    cardNumber,
    maskedPan: card.maskedPan,
    action: normalizedAction,
    blockReason: normalizedReason,
    newStatus,
    previousStatus,
    timestamp: new Date().toISOString(),
    message: `Card ${actionLabel} successfully`
  });
};

// POST /cards/create-for-customer — create a card for an existing customer
const createCardForCustomer = (req, res) => {
  const { requestInfo, customerId, cardType } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (!customerId) {
    return res.status(400).json({ status: 'ERROR', message: 'customerId is required' });
  }

  const customer = db.prepare('SELECT * FROM customers WHERE customerId = ?').get(customerId);
  if (!customer) {
    return res.status(404).json({ status: 'ERROR', message: 'Customer not found' });
  }

  const normalizedCardType = cardType ? String(cardType).toUpperCase() : 'PHYSICAL';
  if (!['PHYSICAL', 'VIRTUAL', 'PREPAID'].includes(normalizedCardType)) {
    return res.status(400).json({ status: 'ERROR', message: 'Invalid cardType. Must be PHYSICAL, VIRTUAL or PREPAID' });
  }

  const { count } = db.prepare('SELECT COUNT(*) as count FROM cards').get();
  const cardId     = `CARD${String(count + 100).slice(-3)}`;
  const cardNumber = generateCardNumber();
  const maskedPan  = maskCardNumber(cardNumber);
  const iban       = generateIBAN();
  const expiry     = getExpiryDate();
  const cardHolderName = `${customer.firstName.toUpperCase()} ${customer.lastName.toUpperCase()}`;

  db.prepare(`
    INSERT INTO cards (cardId, customerId, cardNumber, maskedPan, cardHolderName, cardType,
      cardProduct, status, isBlocked, blockType, blockReason, isContactless, expiryDate,
      activationDate, cvv, accountNumber, accountIban, accountHolder, bankCode, balance, currency)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    cardId, customerId, cardNumber, maskedPan, cardHolderName,
    normalizedCardType, 'VISA_DEBIT', 'INACTIVE', 0, null, null, 1,
    expiry, null, generateCVV(),
    iban, iban, `${customer.firstName} ${customer.lastName}`,
    '30001', 0.00, 'EUR'
  );

  res.status(201).json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: requestInfo.requestUID,
      timestamp: new Date().toISOString()
    },
    cardNumber,
    maskedPan,
    cardHolderName,
    cardType: normalizedCardType,
    status: 'INACTIVE',
    cardProduct: 'VISA_DEBIT',
    expiryDate: expiry,
    currency: 'EUR',
    customerId,
    cardId,
    message: 'Card created successfully'
  });
};

// POST /cards/delete — only allowed if INACTIVE and balance = 0
const deleteCard = (req, res) => {
  const { requestInfo, cardNumber } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (!cardNumber) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'cardNumber is required',
        timestamp: new Date().toISOString()
      }
    });
  }

  const card = db.prepare('SELECT * FROM cards WHERE cardNumber = ?').get(cardNumber);
  if (!card) {
    return res.status(404).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'CARD_NOT_FOUND',
        errorDescription: 'Card not found',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (card.status === 'ACTIVE' || card.status === 'BLOCKED') {
    return res.status(400).json({ status: 'ERROR', message: 'Cannot delete an active or blocked card' });
  }

  if (card.balance > 0) {
    return res.status(400).json({ status: 'ERROR', message: 'Cannot delete a card with remaining balance' });
  }

  db.prepare('DELETE FROM transactions WHERE cardId = ?').run(card.cardId);
  db.prepare('DELETE FROM cards WHERE cardNumber = ?').run(cardNumber);

  res.json({ status: 'SUCCESS', message: 'Card deleted successfully' });
};

module.exports = { createCard, createCardForCustomer, getCardInfo, getCardTransactions, performCardAction, deleteCard };
