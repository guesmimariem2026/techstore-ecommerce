const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Le nom du produit est requis'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'La description est requise'],
    },
    price: {
      type: Number,
      required: [true, 'Le prix est requis'],
      min: 0,
    },
    category: {
      type: String,
      required: [true, 'La catégorie est requise'],
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    image: {
      type: String,
      required: [true, "L'URL de l'image est requise"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);