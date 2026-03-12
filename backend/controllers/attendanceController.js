const Attendance = require("../models/Attendance");
const User = require("../models/User");
const mongoose = require('mongoose');


exports.markAttendance = async (req, res) => {
  try {
    const { studentId, status, date, subject } = req.body;
    const teacherId = req.user._id;

    if (!studentId || !status || !subject)
      return res.status(400).json({ error: "studentId, status & subject required" });

    const recordDate = new Date(date);
    recordDate.setHours(0, 0, 0, 0);

    const existing = await Attendance.findOne({
      studentId,
      teacherId,
      subject,
      date: recordDate,
    });

    if (existing) {
      existing.status = status;
      await existing.save();
      return res.json({ message: "Attendance updated", attendance: existing });
    }

    const newAttendance = await Attendance.create({
      studentId,
      teacherId,
      subject,
      date: recordDate,
      status,
    });

    res.json({ message: "Attendance marked", attendance: newAttendance });
  } catch (err) {
    console.error("markAttendance ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// --------------------- BULK SAVE ---------------------
exports.bulkSaveAttendance = async (req, res) => {
  try {
    const { attendance } = req.body;
    const teacherId = req.user._id;

    if (!Array.isArray(attendance) || attendance.length === 0)
      return res.status(400).json({ error: "Attendance list empty" });

    const validAttendance = attendance.filter((a) => a.studentId && a.status && a.subject);

    if (validAttendance.length === 0)
      return res.status(400).json({ error: "No valid attendance entries" });

    const seen = new Set();
    const filteredAttendance = [];
    const skipped = [];


    async function resolveStudentId(id) {
      if (!id) return null;
      if (typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id)) return id;
      const u = await User.findOne({ $or: [{ username: id }, { regNo: id }, { studentId: id }] }).lean();
      if (u && u._id) return u._id.toString();
      return null;
    }

    for (const item of validAttendance) {
      const recordDate = new Date(item.date || new Date());
      recordDate.setHours(0, 0, 0, 0);

      const realStudentId = await resolveStudentId(item.studentId);
      if (!realStudentId) {
        skipped.push({ ...item, reason: 'Student not found' });
        continue;
      }

      const key = `${realStudentId}-${item.subject}-${recordDate.toISOString()}`;
      if (!seen.has(key)) {
        seen.add(key);
        filteredAttendance.push({ ...item, studentId: realStudentId, teacherId, recordDate });
      } else {
        skipped.push({ ...item, reason: 'Duplicate in request' });
      }
    }


    const bulkOps = filteredAttendance.map((item) => {
      const { studentId, status, subject, recordDate } = item;
      return {
        updateOne: {
          filter: { studentId, teacherId, subject, date: recordDate },
          update: {
            $set: {
              status,
              studentId,
              teacherId,
              subject,
              date: recordDate,
            },
          },
          upsert: true,
        },
      };
    });


    try { console.log('[bulkSaveAttendance] bulkOps sample:', bulkOps.slice(0,6)); } catch(e){console.warn('bulkOps log failed',e)}

    let bulkResult = null;
    try {
      bulkResult = await Attendance.bulkWrite(bulkOps, { ordered: false });
    } catch (err) {

      console.error("bulkWrite ERROR:", err);
    }

    
    let savedCount = 0;
    let savedEntries = null;
    if (bulkResult) {
      const inserted = bulkResult.insertedCount || 0;
      const upserted = bulkResult.upsertedCount || 0;
      const matched = bulkResult.matchedCount || 0;
      const modified = bulkResult.modifiedCount || 0;
      savedCount = inserted + upserted + matched + modified;
      savedEntries = { inserted, upserted, matched, modified };
    }

    console.log(`[bulkSaveAttendance] processed=${filteredAttendance.length} saved=${savedCount} skipped=${skipped.length}`);
    if (skipped.length > 0) console.warn('[bulkSaveAttendance] skipped entries:', skipped);

    res.json({
      success: true,
      message: 'Bulk attendance saved',
      processed: filteredAttendance.length,
      savedCount: savedCount,
      savedEntries: savedEntries,
      skippedEntries: skipped,
    });
  } catch (err) {
    console.error("bulkSave ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
};


// --------------------- GET BY STUDENT ---------------------
exports.getAttendanceByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!studentId)
      return res.status(400).json({ error: "studentId required" });

    
    let queryStudentId = studentId;
    const isHex24 = typeof studentId === 'string' && /^[a-fA-F0-9]{24}$/.test(studentId);
    if (!isHex24) {
      const user = await User.findOne({ $or: [{ username: studentId }, { regNo: studentId }, { studentId: studentId }] }).lean();
      if (user && user._id) queryStudentId = user._id;
    }

    const data = await Attendance.find({ studentId: queryStudentId }).sort({ date: -1 });

    res.json(data);
  } catch (err) {
    console.error("getAttendanceByStudent ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// --------------------- DEBUG: RAW ATTENDANCE FOR A STUDENT ---------------------
exports.debugGetStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;
    if (!studentId) return res.status(400).json({ error: "studentId required" });
    
    let queryStudentId = studentId;
    
    const isHex24 = typeof studentId === 'string' && /^[a-fA-F0-9]{24}$/.test(studentId);
    if (!isHex24) {
      try {
        const user = await User.findOne({ $or: [{ username: studentId }, { regNo: studentId }, { studentId: studentId }] }).lean();
        if (user && user._id) {
          queryStudentId = user._id;
        }
      } catch (e) {
        
        console.warn('debugGetStudentAttendance: user lookup failed', e && e.message);
      }
    }

    const docs = await Attendance.find({ studentId: queryStudentId }).sort({ date: -1 }).lean();
    const counts = {
      total: docs.length,
      present: docs.filter((d) => d.status === "Present").length,
      absent: docs.filter((d) => d.status === "Absent").length,
    };
    return res.json({ success: true, counts, docs });
  } catch (err) {
    console.error("debugGetStudentAttendance ERROR:", err && err.stack ? err.stack : err);
    res.status(500).json({ error: "Server error", message: err && err.message });
  }
};

// --------------------- GET ATTENDANCE FOR TEACHER / SUBJECT / DATE ---------------------
exports.getAttendanceByTeacherDate = async (req, res) => {
  try {
    const teacherId = req.user._id;
    const { date, subject } = req.query;

    if (!date || !subject) return res.status(400).json({ error: 'date and subject query params required' });

    const recordDate = new Date(date);
    recordDate.setHours(0, 0, 0, 0);

    const docs = await Attendance.find({ teacherId, subject, date: recordDate }).lean();
    res.json({ success: true, docs });
  } catch (err) {
    console.error('getAttendanceByTeacherDate ERROR:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// --------------------- DEBUG: INDEXES + SAMPLE DOCS ---------------------
exports.debugIndexes = async (req, res) => {
  try {
    const coll = Attendance.collection;
    const indexes = await coll.indexes();

    // optional filters
    const { teacherId, date, subject } = req.query;
    const q = {};
    if (teacherId) q.teacherId = teacherId;
    if (subject) q.subject = subject;
    if (date) {
      const d = new Date(date);
      d.setHours(0,0,0,0);
      q.date = d;
    }

    const docs = await Attendance.find(q).limit(50).lean();

    return res.json({ success: true, indexes, sampleCount: docs.length, docs });
  } catch (err) {
    console.error('debugIndexes ERROR:', err);
    res.status(500).json({ error: 'Server error' });
  }
};



