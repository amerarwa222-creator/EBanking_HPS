// Customers Routes
// Defines customer management endpoints

const express = require('express');
const router = express.Router();
const customersController = require('../controllers/customers.controller');

// POST /customers/create
router.post('/create', customersController.createCustomer);

module.exports = router;
