const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  patientId: String,
  patientName: String,
  providerId: String,
  serviceType: String,
  eventType: String,
  startDate: String,
  endDate: String,
  startTime: String,
  endTime: String,
  status: String,
  notes: String,
  isRecurring: Boolean,
  recurrencePattern: String,
  recurrenceEndDate: String,
  recurrenceCustomDates: { type: [String], default: [] }, // New Field
  exceptionDates: { type: [String], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', AppointmentSchema);