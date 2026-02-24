const mongoose = require('mongoose');

const applicantSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  appliedAt: { type: Date, default: Date.now }
});

const jobPostSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  duration: { type: String, required: true },
  requiredSkills: [{ type: String }],
  deadline: { type: Date, required: true },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  applicants: [applicantSchema]
}, { timestamps: true });

module.exports = mongoose.model('JobPost', jobPostSchema);
