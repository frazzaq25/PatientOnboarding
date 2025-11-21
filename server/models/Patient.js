const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  // We add 'id' to store the Frontend ID (e.g., PT-1001) explicitly
  id: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  mrn: String,
  sex: String,
  dateOfBirth: String,
  email: String,
  phone: String,
  status: String,
  
  // Address Object
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },

  // Arrays
  servicesRequested: [String],
  diagnosisCodes: [String],
  
  // Insurance Object
  insurance: {
    providerName: String,
    payerId: String,
    policyNumber: String,
    policyHolderName: String,
    relationToPatient: String,
    copay: Number,
    deductibleIndividual: Number,
    oopMaxIndividual: Number,
    coinsurancePercentage: Number, 
    authRequired: Boolean
  },
  
  // Billing Settings
  billingSettings: {
      acceptAssignment: Boolean,
      submissionReason: String,
      isEmploymentAccident: Boolean,
      isAutoAccident: Boolean,
      isOtherAccident: Boolean,
      outsideLab: Boolean
  },

  // Eligibility Object
  eligibility: {
      isVerified: Boolean,
      deductibleAccumulated: Number,
      oopAccumulated: Number,
      allowedAmountEstimate: Number,
      estimatedPatientCost: Number,
      planDeductible: Number,
      planCopay: Number,
      planCoinsurance: Number,
      planOopMax: Number
  },
  
  // Simple arrays for docs/logs
  documents: { type: Array, default: [] },
  logs: { type: Array, default: [] },

  // Date Tracking
  dateAdded: { type: Date, default: Date.now },
  nextFollowUpDate: String
}, { timestamps: true });

module.exports = mongoose.model('Patient', PatientSchema);