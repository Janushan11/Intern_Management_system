const User = require('../models/User');
const JobPost = require('../models/JobPost');
const DiaryEntry = require('../models/DiaryEntry');
const Feedback = require('../models/Feedback');
const QuizAttempt = require('../models/QuizAttempt');

// GET /api/admin/dashboard
const getDashboard = async (_req, res) => {
  try {
    const [totalUsers, totalStudents, totalCompanies, totalSupervisors,
      activePosts, pendingDiaries, totalFeedback] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'company' }),
      User.countDocuments({ role: 'supervisor' }),
      JobPost.countDocuments({ status: 'open' }),
      DiaryEntry.countDocuments({ status: 'pending' }),
      Feedback.countDocuments()
    ]);
    res.json({ totalUsers, totalStudents, totalCompanies, totalSupervisors, activePosts, pendingDiaries, totalFeedback });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    const total = await User.countDocuments(filter);
    res.json({ users, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/users/:id/approve
const approveUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/users/:id/disable
const disableUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isApproved: false }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/reports/applications
const reportApplications = async (_req, res) => {
  try {
    const jobs = await JobPost.find()
      .populate('company', 'name companyName email')
      .populate('applicants.student', 'name email');
    const report = jobs.map(j => ({
      job: j.title,
      company: j.company,
      status: j.status,
      totalApplicants: j.applicants.length,
      accepted: j.applicants.filter(a => a.status === 'accepted').length,
      rejected: j.applicants.filter(a => a.status === 'rejected').length,
      pending: j.applicants.filter(a => a.status === 'pending').length
    }));
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/reports/diary
const reportDiary = async (_req, res) => {
  try {
    const entries = await DiaryEntry.find()
      .populate('intern', 'name email')
      .populate('supervisor', 'name email')
      .sort({ date: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/reports/feedback
const reportFeedback = async (_req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate('student', 'name email')
      .populate('company', 'name companyName');
    const avgRating = feedbacks.reduce((sum, f) => sum + f.rating, 0) / (feedbacks.length || 1);
    res.json({ feedbacks, avgRating: avgRating.toFixed(2) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getDashboard, getUsers, approveUser, disableUser, deleteUser, reportApplications, reportDiary, reportFeedback };
