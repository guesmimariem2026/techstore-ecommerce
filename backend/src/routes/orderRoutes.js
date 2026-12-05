const express = require('express');
const router = express.Router();
const {
  createCheckoutSession,
  confirmOrderPayment,
  getOrders,
} = require('../controllers/orderController');

router.post('/checkout', createCheckoutSession);
router.post('/confirm', confirmOrderPayment);
router.get('/', getOrders);

module.exports = router;