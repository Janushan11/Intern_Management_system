const mongoose = require('mongoose');

const diaryEntrySchema = new mongoose.Schema({
  intern: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  tasksCompleted: { type: String, required: true },
  hoursWorked: { type: Number, required: true },
  notes: { type: String },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  supervisorComment: { type: String },
  supervisor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('DiaryEntry', diaryEntrySchema);
