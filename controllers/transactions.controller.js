// Transactions Controller
// Handles transaction logic (legacy endpoints)
// Note: Transactions are primarily accessed via GET /cards/transactions

const { transactions, cards } = require('../data/mockData');

// Get transactions for a card (legacy endpoint)
const getTransactions = (req, res) => {
  const { cardId } = req.query;

  if (!cardId) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "cardId is required",
        timestamp: new Date().toISOString()
      }
    });
  }

  const cardTransactions = transactions.filter(t => t.cardId === cardId);
  
  res.json({
    responseInfo: {
      resultID: "SUCCESS",
      errorCode: null,
      errorDescription: null,
      timestamp: new Date().toISOString()
    },
    cardId: cardId,
    totalTransactions: cardTransactions.length,
    transactions: cardTransactions
  });
};

// Note: Creating transactions is not part of the simulation API
// Transactions exist only as mock data for testing

module.exports = {
  getTransactions
};