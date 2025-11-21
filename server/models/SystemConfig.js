
const mongoose = require('mongoose');

// Single model to hold system lists for simplicity in this architecture
const SystemConfigSchema = new mongoose.Schema({
  type: { type: String, required: true }, // 'CPT', 'DX', 'PAYER'
  data: { type: mongoose.Schema.Types.Mixed, required: true } 
}, { timestamps: true });

module.exports = mongoose.model('SystemConfig', SystemConfigSchema);
