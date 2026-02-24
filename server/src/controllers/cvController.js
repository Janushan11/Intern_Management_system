const CV = require('../models/CV');

// POST /api/cv (create or update)
const upsertCV = async (req, res) => {
  try {
    const cv = await CV.findOneAndUpdate(
      { student: req.user._id },
      { ...req.body, student: req.user._id, updatedAt: Date.now() },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(cv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cv/me
const getMyCV = async (req, res) => {
  try {
    const cv = await CV.findOne({ student: req.user._id }).populate('student', 'name email');
    if (!cv) return res.status(404).json({ message: 'CV not found' });
    res.json(cv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cv/:id (admin view)
const getCVById = async (req, res) => {
  try {
    const cv = await CV.findById(req.params.id).populate('student', 'name email');
    if (!cv) return res.status(404).json({ message: 'CV not found' });
    res.json(cv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { upsertCV, getMyCV, getCVById };
