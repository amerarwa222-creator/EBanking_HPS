// Cards Routes
// Defines card management endpoints

const express = require('express');
const router = express.Router();
const cardsController = require('../controllers/cards.controller');

// POST /cards/create
router.post('/create', cardsController.createCard);

// POST /cards/info
router.post('/info', cardsController.getCardInfo);

// POST /cards/transactions
router.post('/transactions', cardsController.getCardTransactions);

// POST /cards/action
router.post('/action', cardsController.performCardAction);

module.exports = router;