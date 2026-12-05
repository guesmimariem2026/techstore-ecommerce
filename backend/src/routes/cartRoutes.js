const express = require('express');
const router = express.Router();
const { getCart, addToCart, updateCartItem, removeFromCart } = require('../controllers/cartController');

router.get('/:sessionId', getCart);
router.post('/', addToCart);
router.put('/', updateCartItem);
router.delete('/:sessionId/:productId', removeFromCart);

module.exports = router;