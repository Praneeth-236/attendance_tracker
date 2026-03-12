const LeaveRequest = require('../models/LeaveRequest');
const User = require('../models/User');


exports.applyLeave = async (req, res) => {
  try {
    const { studentId, fromDate, toDate, reason } = req.body;

    if (!studentId || !fromDate || !toDate || !reason)
      return res.status(400).json({ error: "Missing fields" });

    const student = await User.findById(studentId);
    if (!student) return res.status(404).json({ error: "Student not found" });

    const leave = new LeaveRequest({
      student: studentId,
      fromDate,
      toDate,
      reason,
      status: "pending",
    });

    await leave.save();
    res.json({ message: "Leave applied", leave });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getLeaves = async (req, res) => {
  try {
    const leaves = await LeaveRequest.find()
      .populate("student", "username name _id") 
      .sort({ appliedAt: -1 });

    res.json(leaves);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getStudentLeaves = async (req, res) => {
  try {
    const { studentId } = req.params;

    const leaves = await LeaveRequest.find({ student: studentId }).sort({
      appliedAt: -1,
    });

    res.json(leaves);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.reviewLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reviewerId } = req.body;

    if (!["approved", "rejected"].includes(status))
      return res.status(400).json({ error: "Invalid status" });

    const leave = await LeaveRequest.findById(id);
    if (!leave) return res.status(404).json({ error: "Leave not found" });

    leave.status = status;
    leave.reviewedBy = reviewerId || null;  
    leave.reviewedAt = new Date();

    await leave.save();

    res.json({ message: "Leave updated", leave });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

