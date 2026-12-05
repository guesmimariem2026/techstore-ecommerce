require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'MacBook Pro 14" M3 Pro',
    description: 'Puce Apple M3 Pro, 18 Go de RAM, SSD 512 Go, écran Liquid Retina XDR.',
    price: 2499,
    category: 'Ordinateurs',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
    stock: 15
  },
  {
    name: 'iPhone 15 Pro Max',
    description: 'Titane naturel, 256 Go, puce A17 Pro, système photo pro.',
    price: 1479,
    category: 'Smartphones',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600',
    stock: 25
  },
  {
    name: 'Sony WH-1000XM5',
    description: 'Casque sans fil à réduction de bruit active, autonomie 30 heures.',
    price: 349,
    category: 'Audio',
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600',
    stock: 40
  },
  {
    name: 'Clavier Mécanique Keychron Q1',
    description: 'Clavier mécanique custom en aluminium CNC, switches tactiles, rétroéclairage RGB.',
    price: 199,
    category: 'Accessoires',
    image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600',
    stock: 30
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);
    console.log('Base de données remplie avec succès !');
    process.exit();
  } catch (error) {
    console.error('Erreur lors du seed :', error);
    process.exit(1);
  }
};

seedDatabase();