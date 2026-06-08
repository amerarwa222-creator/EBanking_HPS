const db = require('../data/database');

const getTransactions = (req, res) => {
  const { cardId } = req.query;

  if (!cardId) {
    return res.status(400).json({
      responseInfo: {
        resultID: 'FAILED', errorCode: 'INVALID_REQUEST',
        errorDescription: 'cardId is required',
        timestamp: new Date().toISOString()
      }
    });
  }

  const cardTransactions = db
    .prepare('SELECT * FROM transactions WHERE cardId = ? ORDER BY transactionDate DESC')
    .all(cardId)
    .map(t => ({ ...t, merchant: JSON.parse(t.merchant) }));

  res.json({
    responseInfo: {
      resultID: 'ProceedWithSuccess', errorCode: '00000',
      errorDescription: 'PROCESSED WITH SUCCESS',
      responseUID: null,
      timestamp: new Date().toISOString()
    },
    cardId,
    totalTransactions: cardTransactions.length,
    transactions: cardTransactions
  });
};

module.exports = { getTransactions };
