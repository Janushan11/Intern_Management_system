const Feedback = require('../models/Feedback');

// POST /api/feedback
const createFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.create({ ...req.body, student: req.user._id });
    res.status(201).json(feedback);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/feedback
const getFeedback = async (_req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate('student', 'name email')
      .populate('company', 'name companyName')
      .sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/feedback/summary
const getSummary = async (_req, res) => {
  try {
    const feedbacks = await Feedback.find();
    if (!feedbacks.length) return res.json({ avgRating: 0, total: 0 });
    const avgRating = feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length;
    const byCompany = {};
    for (const f of feedbacks) {
      const key = f.company.toString();
      if (!byCompany[key]) byCompany[key] = { total: 0, count: 0 };
      byCompany[key].total += f.rating;
      byCompany[key].count += 1;
    }
    res.json({ avgRating: avgRating.toFixed(2), total: feedbacks.length, byCompany });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createFeedback, getFeedback, getSummary };
