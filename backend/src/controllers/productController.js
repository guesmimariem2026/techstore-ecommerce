const Product = require('../models/Product');

// Récupérer tous les produits
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Récupérer un produit par ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Produit non trouvé' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Ajouter un nouveau produit (Admin)
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, image } = req.body;
    const newProduct = new Product({
      name,
      description,
      price: Number(price),
      category,
      stock: Number(stock),
      image: image || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600',
    });
    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    res.status(400).json({ message: 'Erreur lors de la création', error: error.message });
  }
};

// Modifier un produit existant (Admin)
exports.updateProduct = async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedProduct) return res.status(404).json({ message: 'Produit non trouvé' });
    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: 'Erreur lors de la modification', error: error.message });
  }
};

// Supprimer un produit (Admin)
exports.deleteProduct = async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) return res.status(404).json({ message: 'Produit non trouvé' });
    res.json({ message: 'Produit supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la suppression', error: error.message });
  }
};

// Peupler la base de données avec des produits de démonstration
exports.seedProducts = async (req, res) => {
  try {
    await Product.deleteMany();
    const sampleProducts = [
      {
        name: 'MacBook Pro 14" M3',
        description: 'Ordinateur portable haute performance avec puce Apple M3, 16Go RAM, 512Go SSD.',
        price: 1999,
        category: 'Ordinateurs',
        stock: 15,
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
      },
      {
        name: 'iPhone 15 Pro Max',
        description: 'Titane naturel, 256 Go, puce A17 Pro, système photo pro.',
        price: 1479,
        category: 'Smartphones',
        stock: 25,
        image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600',
      },
      {
        name: 'Sony WH-1000XM5',
        description: 'Casque sans fil à réduction de bruit active, autonomie 30 heures.',
        price: 349,
        category: 'Audio',
        stock: 40,
        image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600',
      },
      {
        name: 'Clavier Mécanique Keychron Q1',
        description: 'Clavier mécanique custom en aluminium CNC, switches tactiles, rétroéclairage RGB.',
        price: 199,
        category: 'Accessoires',
        stock: 30,
        image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600',
      },
    ];
    const createdProducts = await Product.insertMany(sampleProducts);
    res.status(201).json(createdProducts);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors du seed', error: error.message });
  }
};