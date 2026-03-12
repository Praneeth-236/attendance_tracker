const express = require("express");
const router = express.Router();
const User = require("../models/User");
console.log("students loaded")


router.post("/add", async (req, res) => {
  try {
    const { username, name, email, password } = req.body;

    if (!username || !name || !email || !password) {
      return res.status(400).json({ error: "All fields required" });
    }

    const newStudent = new User({
      username,
      name,
      email,
      password,
      role: "student",
    });

    await newStudent.save();
    res.json({ message: "Student added successfully", student: newStudent });
  } catch (err) {
    console.error("Add Student Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});


router.get("/", async (req, res) => {
  try {
    const students = await User.find({ role: "student" });
    res.json(students);
  } catch (err) {
    console.error("Get Students Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
