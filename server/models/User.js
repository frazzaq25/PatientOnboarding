
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // In a real production app, use bcrypt to hash this
  role: { type: String, default: 'Staff' },
  status: { type: String, default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
