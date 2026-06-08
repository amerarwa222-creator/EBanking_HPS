// Cards Routes
// Defines card management endpoints

const express = require('express');
const router = express.Router();
const cardsController = require('../controllers/cards.controller');

// POST /cards/create
router.post('/create', cardsController.createCard);

// POST /cards/create-for-customer
router.post('/create-for-customer', cardsController.createCardForCustomer);

// POST /cards/info
router.post('/info', cardsController.getCardInfo);

// POST /cards/transactions
router.post('/transactions', cardsController.getCardTransactions);

// POST /cards/action
router.post('/action', cardsController.performCardAction);

// POST /cards/delete
router.post('/delete', cardsController.deleteCard);

module.exports = router;