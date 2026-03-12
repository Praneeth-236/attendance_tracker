const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const User = require('../models/User');

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/attendance';
const studentId = process.argv[2];
const sessions = Number(process.argv[3] || 4);

if (!studentId) {
  console.error('Usage: node insertTestAttendance.js <studentId> [sessions]');
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to Mongo');

    // find any teacher in the DB (prefer one with role 'teacher')
    let teacher = await User.findOne({ role: 'teacher' }).lean();
    if (!teacher) {
      console.log('No teacher found — creating a temporary teacher user `auto_teacher`');
      const created = await User.create({ role: 'teacher', username: 'auto_teacher', name: 'Auto Teacher', password: 'password', subject: 'TestSubject' });
      teacher = created.toObject ? created.toObject() : created;
    }

    const teacherId = teacher._id.toString();
    const recordDate = new Date();
    recordDate.setHours(0,0,0,0);

    const bulkOps = [];
    for (let s = 1; s <= sessions; s++) {
      bulkOps.push({
        updateOne: {
          filter: { studentId, teacherId, subject: teacher.subject || 'TestSubject', date: recordDate, session: s },
          update: { $set: { studentId, teacherId, subject: teacher.subject || 'TestSubject', date: recordDate, session: s, status: 'Present' } },
          upsert: true,
        }
      });
    }

    const res = await Attendance.bulkWrite(bulkOps, { ordered: false });
    console.log('bulkWrite result:', res);

    const docs = await Attendance.find({ studentId, teacherId, date: recordDate }).sort({ session: 1 }).lean();
    console.log('Inserted/found attendance docs:', JSON.stringify(docs, null, 2));

    process.exit(0);
  } catch (err) {
    console.error('insertTestAttendance ERROR:', err && err.message ? err.message : err);
    process.exit(1);
  }
})();
