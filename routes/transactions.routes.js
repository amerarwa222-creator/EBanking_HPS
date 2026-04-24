// Transactions Routes
// Defines transaction endpoints (legacy)
// Note: Transactions are primarily accessed via GET /cards/transactions

const express = require('express');
const router = express.Router();
const transactionsController = require('../controllers/transactions.controller');

// GET /transactions?cardId=CARD001
router.get('/', transactionsController.getTransactions);

module.exports = router;