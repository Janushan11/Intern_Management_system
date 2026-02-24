const mongoose = require('mongoose');

const cvSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  personalInfo: {
    name: { type: String },
    email: { type: String },
    phone: { type: String },
    address: { type: String },
    github: { type: String },
    linkedin: { type: String }
  },
  summary: { type: String },
  education: [{
    institution: { type: String },
    degree: { type: String },
    year: { type: String }
  }],
  skills: [{ type: String }],
  projects: [{
    title: { type: String },
    description: { type: String },
    technologies: { type: String }
  }],
  experience: [{
    company: { type: String },
    role: { type: String },
    duration: { type: String },
    description: { type: String }
  }],
  certifications: [{
    name: { type: String },
    issuer: { type: String },
    year: { type: String }
  }],
  languages: [{ type: String }],
  selectedTemplate: { type: Number, default: 1 },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CV', cvSchema);
