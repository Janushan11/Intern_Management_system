const mongoose = require('mongoose');

const weeklyProgressSchema = new mongoose.Schema({
  intern: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  supervisor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  week: { type: String, required: true },
  progressNotes: { type: String, required: true },
  attendancePercentage: { type: Number, min: 0, max: 100 }
}, { timestamps: true });

module.exports = mongoose.model('WeeklyProgress', weeklyProgressSchema);
