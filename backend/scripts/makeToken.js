require('dotenv').config();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/attendance';
(async () => {
  try {
    await mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });
    const teacher = await User.findOne({ role: 'teacher' }).lean();
    if (!teacher) {
      console.error('No teacher user found');
      process.exit(1);
    }
    const payload = { id: teacher._id.toString() };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'some_super_secret_key', { expiresIn: '7d' });
    console.log('TOKEN:', token);
    process.exit(0);
  } catch (err) {
    console.error('makeToken ERROR:', err && err.message ? err.message : err);
    process.exit(1);
  }
})();
