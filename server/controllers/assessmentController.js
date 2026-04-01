const Assessment = require('../models/Assessment');

// @desc    Save assessment result
// @route   POST /api/assessments
// @access  Private
const saveAssessmentResult = async (req, res) => {
  try {
    const result = await Assessment.create({
      ...req.body,
      user: req.user._id,
    });
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user assessment history
// @route   GET /api/assessments/my-history
// @access  Private
const getMyHistory = async (req, res) => {
  try {
    const history = await Assessment.find({ user: req.user._id }).sort({ date: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  saveAssessmentResult,
  getMyHistory,
};
