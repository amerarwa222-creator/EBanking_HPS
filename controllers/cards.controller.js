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

function cardRowToAccount(row) {
  return {
    accountNumber: row.accountNumber,
    iban: row.accountIban,
    accountHolder: row.accountHolder,
    bankCode: row.bankCode,
    balance: row.balance,
    currency: row.currency
  };
}

// POST /cards/create
const createCard = (req, res) => {
  const { requestInfo, customerId, cardType, cardProduct, currency } = req.body;

  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'Missing or invalid requestInfo',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (!customerId || !cardType || !cardProduct) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'customerId, cardType, and cardProduct are required',
        timestamp: new Date().toISOString()
      }
    });
  }

  const customer = db.prepare('SELECT * FROM customers WHERE customerId = ?').get(customerId);
  if (!customer) {
    return res.status(404).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'CUSTOMER_NOT_FOUND',
        errorDescription: 'Customer not found',
        timestamp: new Date().toISOString()
      }
    });
  }

  const { count } = db.prepare('SELECT COUNT(*) as count FROM cards').get();
  const cardId = `CARD${String(count + 100).slice(-3)}`;
  const cardNumber = generateCardNumber();
  const maskedPan = maskCardNumber(cardNumber);
  const iban = customer.primaryAddress ? generateIBAN() : null;

  db.prepare(`
    INSERT INTO cards (cardId, customerId, cardNumber, maskedPan, cardHolderName, cardType,
      cardProduct, status, isBlocked, blockType, blockReason, isContactless, expiryDate,
      activationDate, cvv, accountNumber, accountIban, accountHolder, bankCode, balance, currency)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    cardId, customerId, cardNumber, maskedPan,
    `${customer.firstName.toUpperCase()} ${customer.lastName.toUpperCase()}`,
    cardType, cardProduct, 'INACTIVE', 0, null, null, 1,
    getExpiryDate(), null, generateCVV(),
    iban, iban,
    `${customer.firstName} ${customer.lastName}`,
    '30001', 0.00, currency || 'EUR'
  );

  res.status(201).json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      timestamp: new Date().toISOString()
    },
    cardNumber,
    maskedPan,
    cardHolderName: `${customer.firstName.toUpperCase()} ${customer.lastName.toUpperCase()}`,
    status: 'INACTIVE',
    cardProduct,
    expiryDate: getExpiryDate(),
    currency: currency || 'EUR',
    customerId,
    cardId,
    message: 'Card created successfully'
  });
};

// POST /cards/info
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

  const customer = db.prepare('SELECT clientCode FROM customers WHERE customerId = ?').get(card.customerId);

  res.json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      timestamp: new Date().toISOString()
    },
    cardId: card.cardId,
    customerId: card.customerId,
    clientcode: customer?.clientCode || null,
    cardNumber: card.cardNumber,
    maskedPan: card.maskedPan,
    cardHolderName: card.cardHolderName,
    status: card.status,
    isBlocked: Boolean(card.isBlocked),
    blockType: card.blockType,
    blockReason: card.blockReason,
    isContactless: Boolean(card.isContactless),
    cardProduct: card.cardProduct,
    expiryDate: card.expiryDate,
    activationDate: card.activationDate,
    account: cardRowToAccount(card)
  });
};

// POST /cards/transactions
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
    .map(t => ({ ...t, merchant: JSON.parse(t.merchant) }));

  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    cardTransactions = cardTransactions.filter(t => {
      const d = new Date(t.transactionDate);
      return d >= start && d <= end;
    });
  }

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
      timestamp: new Date().toISOString()
    },
    cardNumber,
    page: currentPage,
    pageSize: size,
    totalTransactions,
    totalPages,
    status: 'COMPLETED',
    transactions: paginatedTransactions
  });
};

// POST /cards/action
const performCardAction = (req, res) => {
  const { requestInfo, cardNumber, action, blockType, reason } = req.body;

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

  const validActions = ['ACTIVATE', 'DEACTIVATE', 'BLOCK', 'UNBLOCK'];
  if (!validActions.includes(action)) {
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

  switch (action) {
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
      if (!blockType || !['TEMPORARY', 'PERMANENT'].includes(blockType)) {
        errorResponse = { resultID: 'FAILED', errorCode: 'INVALID_REQUEST', errorDescription: 'blockType is required and must be TEMPORARY or PERMANENT', timestamp: new Date().toISOString() };
      } else if (card.isBlocked) {
        errorResponse = { resultID: 'FAILED', errorCode: 'INVALID_ACTION', errorDescription: 'Card is already blocked', timestamp: new Date().toISOString() };
      } else {
        newStatus = 'BLOCKED';
        db.prepare('UPDATE cards SET status = ?, isBlocked = 1, blockType = ?, blockReason = ? WHERE cardNumber = ?')
          .run('BLOCKED', blockType, reason || 'No reason provided', cardNumber);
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

  const actionLabel = action === 'DEACTIVATE' ? 'deactivated' : `${action.toLowerCase()}ed`;

  res.json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      timestamp: new Date().toISOString()
    },
    cardNumber,
    maskedPan: card.maskedPan,
    action,
    blockType: blockType || null,
    blockReason: reason || null,
    newStatus,
    previousStatus,
    timestamp: new Date().toISOString(),
    message: `Card ${actionLabel} successfully`
  });
};

module.exports = { createCard, getCardInfo, getCardTransactions, performCardAction };
