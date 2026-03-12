const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },

 
  date: { type: Date, required: true },

  status: { type: String, enum: ['Present', 'Absent'], required: true },
 
});


AttendanceSchema.index(
  { studentId: 1, teacherId: 1, subject: 1, date: 1 },
  { unique: true }
);

module.exports = mongoose.model('Attendance', AttendanceSchema);

