const mongoose = require('mongoose');

const CptCodeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  code: { type: String, required: true },
  description: String,
  serviceType: String,
  
  // 1. Default Billed Amount (Standard rate sent to claims)
  defaultBilledAmount: Number,
  
  // 2. Provider Payroll Rates (What you pay the provider)
  providerRates: [{
    providerId: String,
    providerName: String,
    rate: Number
  }],

  // 3. Insurance Allowed Amounts (Contracted rate with specific payers)
  insuranceAllowedAmounts: [{
    payerId: String,
    payerName: String,
    amount: Number
  }],

  // 4. Patient Specific Allowed Amounts (Overrides for specific patients/cash pay)
  patientAllowedAmounts: [{
    patientId: String,
    patientName: String,
    amount: Number
  }]
}, { timestamps: true });

module.exports = mongoose.model('CptCode', CptCodeSchema);