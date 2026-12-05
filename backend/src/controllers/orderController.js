const Stripe = require('stripe');
const Order = require('../models/Order');
const Product = require('../models/Product');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// 1. Créer une session de paiement Stripe + enregistrer la commande "en attente"
exports.createCheckoutSession = async (req, res) => {
  try {
    const { customerEmail, items } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Le panier est vide' });
    }

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.qty, 0);

    // Créer la session Stripe Checkout (mode test)
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: customerEmail || 'client@techstore.tn',
      line_items: items.map((item) => ({
        price_data: {
          currency: 'usd',
          product_data: { name: item.name },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.qty,
      })),
      success_url: `http://localhost:5173/?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:5173/?payment=cancel`,
    });

    // Créer la commande dans MongoDB avec statut "en attente"
    const order = await Order.create({
      customerEmail: customerEmail || 'client@techstore.tn',
      items: items.map((i) => ({
        product: i._id,
        name: i.name,
        price: i.price,
        quantity: i.qty,
      })),
      totalAmount,
      stripePaymentIntentId: session.id,
      status: 'en attente',
    });

    res.json({ url: session.url, orderId: order._id });
  } catch (error) {
    res.status(500).json({ message: 'Erreur Stripe', error: error.message });
  }
};

// 2. Confirmer le paiement après retour de Stripe + décrémenter le stock
exports.confirmOrderPayment = async (req, res) => {
  try {
    const { sessionId } = req.body;
    const order = await Order.findOne({ stripePaymentIntentId: sessionId });
    if (!order) return res.status(404).json({ message: 'Commande introuvable' });

    if (order.status !== 'payée') {
      order.status = 'payée';
      await order.save();

      // Décrémentation automatique du stock
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity },
        });
      }
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Erreur confirmation', error: error.message });
  }
};

// 3. Lister toutes les commandes (pour le Dashboard Admin)
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};