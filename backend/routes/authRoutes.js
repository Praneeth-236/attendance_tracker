const express = require('express');
const router = express.Router();
const { login } = require('../controllers/authController');
const User = require('../models/User');

router.post('/login', login);

// Fetch all students (protected if needed later)
router.get('/students', async (req, res) => {
  try {
    const students = await User.find({ role: 'student' });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
