const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/attendance';
const studentId = process.argv[2];

if (!studentId) {
  console.error('Usage: node queryAttendance.js <studentId>');
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });
    const docs = await Attendance.find({ studentId }).sort({ date: -1 }).lean();
    console.log(JSON.stringify(docs, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Error querying attendance:', err && err.message ? err.message : err);
    // Give actionable advice when Mongo can't be reached
    if (err && (err.name === 'MongooseServerSelectionError' || (err.message && err.message.includes('ECONNREFUSED')))) {
      console.error('\nIt looks like your MongoDB instance is not reachable.');
      console.error('Options:');
      console.error('  1) Start local mongod service (Windows):');
      console.error("       Open PowerShell (Admin) and run: `net start MongoDB` or start mongod with your --dbpath");
      console.error('  2) Use Atlas or another remote DB: set the MONGO_URI env var to your connection string:');
      console.error("       Windows (current terminal): $env:MONGO_URI='yourURI'; node scripts\\queryAttendance.js <studentId>");
      console.error('  3) Export or set the MONGO_URI permanently via System Environment Variables');
    }
    process.exit(1);
  }
})();
