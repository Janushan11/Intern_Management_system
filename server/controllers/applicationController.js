const Application = require('../models/Application');

// @desc    Apply for internship
// @route   POST /api/applications
// @access  Private
const applyForInternship = async (req, res) => {
  try {
    const { internshipId, coverLetter } = req.body;
    
    // Check if already applied
    const existing = await Application.findOne({
      internshipId,
      userId: req.user._id
    });
    
    if (existing) {
      return res.status(400).json({ message: 'You have already applied for this internship' });
    }

    const application = await Application.create({
      internshipId,
      userId: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      coverLetter,
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user applications
// @route   GET /api/applications/my-applications
// @access  Private
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user._id })
      .populate('internshipId')
      .sort({ appliedAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  applyForInternship,
  getMyApplications,
};
