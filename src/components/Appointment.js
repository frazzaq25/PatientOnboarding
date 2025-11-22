const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  patientId: String,
  patientName: String,
  providerId: String,
  serviceType: String,
  
  // New Telehealth Fields
  appointmentType: { type: String, default: 'In-Office' }, // Video, Audio, Home, In-Office
  locationCode: String, // POS Code
  modifier: String, // CMS Modifier
  transcription: String, // Call transcript
  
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
  recurrenceCustomDates: { type: [String], default: [] },
  exceptionDates: { type: [String], default: [] } 
}, { timestamps: true });

module.exports = mongoose.model('Appointment', AppointmentSchema);