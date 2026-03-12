const mongoose = require('mongoose');


mongoose.models = mongoose.models || {};

const LeaveRequestSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  fromDate: { type: Date, required: true },
  toDate: { type: Date, required: true },

  reason: { type: String, required: true },

  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },

  appliedAt: { type: Date, default: Date.now },

  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reviewedAt: { type: Date, default: null }
});

module.exports =
  mongoose.models.LeaveRequest ||
  mongoose.model('LeaveRequest', LeaveRequestSchema);
