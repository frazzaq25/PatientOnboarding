const mongoose = require('mongoose');

const ProviderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  npi: String,
  specialty: String,
  email: String,
  phone: String,
  taxId: String,
  caqhId: String,
  pecosId: String,
  stateLicense: String,
  activePayers: [String], // Array of Payer IDs
  credentialingDocs: Array
}, { timestamps: true });

module.exports = mongoose.model('Provider', ProviderSchema);