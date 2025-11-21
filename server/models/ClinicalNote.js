
const mongoose = require('mongoose');

const ClinicalNoteSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  patientId: String,
  appointmentId: String,
  templateId: String,
  templateName: String,
  dateCreated: String,
  providerName: String,
  content: { type: Map, of: mongoose.Schema.Types.Mixed },
  billedCodes: Array,
  isSigned: Boolean
}, { timestamps: true });

module.exports = mongoose.model('ClinicalNote', ClinicalNoteSchema);
