const express = require('express');
const router  = express.Router();
const admin   = require('../controllers/admin.controller');

router.post('/login',                        admin.adminLogin);
router.get('/stats',                         admin.getStats);
router.get('/stats/charts',                  admin.getStatsCharts);
router.get('/customers',                     admin.getCustomers);
router.get('/customers/:customerId/cards',   admin.getCustomerCards);
router.get('/cards',                         admin.getCards);
router.post('/cards/action',                 admin.cardAction);
router.get('/transactions',                  admin.getTransactions);
router.get('/recent-activity',               admin.getRecentActivity);
router.post('/users/approve',                admin.approveUser);
router.post('/users/delete',                 admin.deleteUser);
router.post('/users/add',                    admin.addUser);
router.post('/settings/password',            admin.changePassword);

module.exports = router;
