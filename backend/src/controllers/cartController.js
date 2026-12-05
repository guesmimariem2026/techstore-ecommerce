const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Consulter le panier via sessionId
exports.getCart = async (req, res) => {
  try {
    const { sessionId } = req.params;
    let cart = await Cart.findOne({ sessionId }).populate('items.product');
    if (!cart) {
      cart = await Cart.create({ sessionId, items: [] });
    }
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Ajouter un article au panier
exports.addToCart = async (req, res) => {
  try {
    const { sessionId, productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Produit introuvable' });

    let cart = await Cart.findOne({ sessionId });
    if (!cart) {
      cart = new Cart({ sessionId, items: [] });
    }

    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();
    const updatedCart = await Cart.findById(cart._id).populate('items.product');
    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: 'Erreur ajout panier', error: error.message });
  }
};

// Modifier la quantité d'un article
exports.updateCartItem = async (req, res) => {
  try {
    const { sessionId, productId, quantity } = req.body;
    const cart = await Cart.findOne({ sessionId });
    if (!cart) return res.status(404).json({ message: 'Panier introuvable' });

    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
    if (itemIndex > -1) {
      if (quantity <= 0) {
        cart.items.splice(itemIndex, 1);
      } else {
        cart.items[itemIndex].quantity = quantity;
      }
      await cart.save();
    }

    const updatedCart = await Cart.findById(cart._id).populate('items.product');
    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: 'Erreur mise à jour panier', error: error.message });
  }
};

// Supprimer un article du panier
exports.removeFromCart = async (req, res) => {
  try {
    const { sessionId, productId } = req.params;
    const cart = await Cart.findOne({ sessionId });
    if (!cart) return res.status(404).json({ message: 'Panier introuvable' });

    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate('items.product');
    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: 'Erreur suppression article', error: error.message });
  }
};