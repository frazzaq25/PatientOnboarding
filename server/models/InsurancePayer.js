const mongoose = require('mongoose');

const InsurancePayerSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  payerId: String,
  defaultTimelyFiling: Number
}, { timestamps: true });

module.exports = mongoose.model('InsurancePayer', InsurancePayerSchema);