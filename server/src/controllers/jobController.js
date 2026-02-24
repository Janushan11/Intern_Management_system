const JobPost = require('../models/JobPost');

// POST /api/jobs
const createJob = async (req, res) => {
  try {
    const job = await JobPost.create({ ...req.body, company: req.user._id });
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/jobs
const getJobs = async (req, res) => {
  try {
    const { skills, page = 1, limit = 20 } = req.query;
    const filter = { status: 'open' };
    if (skills) filter.requiredSkills = { $in: skills.split(',').map(s => s.trim()) };
    const jobs = await JobPost.find(filter)
      .populate('company', 'name companyName')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    const total = await JobPost.countDocuments(filter);
    res.json({ jobs, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/jobs/:id
const getJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id).populate('company', 'name companyName email');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/jobs/:id
const updateJob = async (req, res) => {
  try {
    const job = await JobPost.findOne({ _id: req.params.id, company: req.user._id });
    if (!job) return res.status(404).json({ message: 'Job not found or not authorized' });
    Object.assign(job, req.body);
    await job.save();
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const job = await JobPost.findOneAndDelete({ _id: req.params.id, company: req.user._id });
    if (!job) return res.status(404).json({ message: 'Job not found or not authorized' });
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/jobs/:id/apply
const applyJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.status === 'closed') return res.status(400).json({ message: 'Job is closed' });
    const already = job.applicants.find(a => a.student.toString() === req.user._id.toString());
    if (already) return res.status(409).json({ message: 'Already applied' });
    job.applicants.push({ student: req.user._id });
    await job.save();
    res.status(201).json({ message: 'Applied successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/jobs/:id/applicants
const getApplicants = async (req, res) => {
  try {
    const job = await JobPost.findOne({ _id: req.params.id, company: req.user._id })
      .populate('applicants.student', 'name email');
    if (!job) return res.status(404).json({ message: 'Job not found or not authorized' });
    res.json(job.applicants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/jobs/:id/applicants/:studentId
const updateApplicantStatus = async (req, res) => {
  try {
    const job = await JobPost.findOne({ _id: req.params.id, company: req.user._id });
    if (!job) return res.status(404).json({ message: 'Job not found or not authorized' });
    const applicant = job.applicants.find(a => a.student.toString() === req.params.studentId);
    if (!applicant) return res.status(404).json({ message: 'Applicant not found' });
    applicant.status = req.body.status;
    await job.save();
    res.json({ message: 'Status updated', applicant });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createJob, getJobs, getJob, updateJob, deleteJob, applyJob, getApplicants, updateApplicantStatus };
