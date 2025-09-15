const mongoose = require('mongoose');

const PoliteTextSchema = new mongoose.Schema({
  original_text: { type: String, required: true },
  polite_text: { type: String, required: true },
  level: { type: Number, required: true },
  favorite: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PoliteText', PoliteTextSchema);