// Customers Routes
// Defines customer management endpoints

const express = require('express');
const router = express.Router();
const customersController = require('../controllers/customers.controller');

// POST /customers/create
router.post('/create', customersController.createCustomer);

// GET /customers/:customerId/cards
router.get('/:customerId/cards', customersController.getCustomerCards);

// GET /customers/:customerId/profile
router.get('/:customerId/profile', customersController.getProfile);

// PATCH /customers/profile
router.patch('/profile', customersController.updateProfile);

module.exports = router;
