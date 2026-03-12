const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
require('dotenv').config();

async function main() {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/attendance';
  console.log('Connecting to', mongoURI);
  await mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected');

  const coll = Attendance.collection;

  try {
    const idxs = await coll.indexes();
    console.log('Current indexes:', idxs.map(i => i.key));

    // Find index that matches the old key (without session)
    const oldIndex = idxs.find(i => i.key && i.key.studentId === 1 && i.key.teacherId === 1 && i.key.subject === 1 && i.key.date === 1 && !('session' in i.key));
    if (oldIndex) {
      console.log('Dropping old index:', oldIndex.name || oldIndex.key);
      await coll.dropIndex(oldIndex.name || oldIndex.key);
    } else {
      console.log('No old index found that matches {studentId,teacherId,subject,date}');
    }

    // Ensure existing docs have session:1 if missing
    const updateResult = await coll.updateMany({ session: { $exists: false } }, { $set: { session: 1 } });
    console.log('Updated existing docs missing session:', updateResult.modifiedCount);

    // Create new unique index including session
    console.log('Creating new unique index on {studentId, teacherId, subject, date, session}');
    await coll.createIndex({ studentId: 1, teacherId: 1, subject: 1, date: 1, session: 1 }, { unique: true });

    console.log('Index migration complete');
  } catch (err) {
    console.error('Error during index migration:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected');
    process.exit(0);
  }
}

main();
