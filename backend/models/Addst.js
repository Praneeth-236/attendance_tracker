const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
  role: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  name: { type: String },
  password: { type: String },
  email: { type: String },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Add', UserSchema);