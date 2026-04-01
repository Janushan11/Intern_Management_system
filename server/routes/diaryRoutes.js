const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const DiarySubmission = require('../models/DiarySubmission');
const User = require('../models/User');
const Connection = require('../models/Connection');
const { protect } = require('../middleware/authMiddleware');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'diary');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Helper function to save base64 file to disk
const saveBase64File = (base64Data, filename) => {
  // Remove data URL prefix if present
  const base64Content = base64Data.replace(/^data:[^;]+;base64,/, '');
  const buffer = Buffer.from(base64Content, 'base64');
  
  // Generate unique filename
  const timestamp = Date.now();
  const uniqueFilename = `${timestamp}_${filename}`;
  const filePath = path.join(uploadsDir, uniqueFilename);
  
  fs.writeFileSync(filePath, buffer);
  
  return {
    filename: uniqueFilename,
    originalName: filename,
    path: `/uploads/diary/${uniqueFilename}`,
    size: `${(buffer.length / 1024).toFixed(1)} KB`
  };
};

// @route   POST /api/diary/submit
// @desc    Submit daily diary entry
// @access  Private (Intern only)
router.post('/submit', protect, async (req, res) => {
  try {
    // Check if user is an intern
    if (req.user.role !== 'intern') {
      return res.status(403).json({ message: 'Only interns can submit diary entries' });
    }

    const { category, description, otherDescription, hoursWorked, files, submittedDate } = req.body;

    // Determine the date to submit for (default to today if not provided)
    const targetDate = submittedDate ? new Date(submittedDate) : new Date();
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Check if already submitted for the target date
    const existingSubmission = await DiarySubmission.findOne({
      intern: req.user.id,
      submittedDate: { $gte: targetDate, $lt: nextDay }
    });

    if (existingSubmission) {
      return res.status(400).json({ message: 'You have already submitted work for this date' });
    }

    // Find the intern's supervisor connection
    const connection = await Connection.findOne({
      intern: req.user.id,
      status: 'accepted'
    });

    let supervisorId = null;
    if (connection) {
      // Look up supervisor by email to get their ID
      const supervisor = await User.findOne({ email: connection.supervisorEmail });
      if (supervisor) {
        supervisorId = supervisor._id;
      }
    }

    // Process files - save to disk and store only metadata in DB
    const processedFiles = [];
    if (files && files.length > 0) {
      for (const file of files) {
        if (file.data) {
          try {
            const savedFile = saveBase64File(file.data, file.name);
            processedFiles.push({
              name: savedFile.originalName,
              path: savedFile.path,
              size: savedFile.size,
              type: file.type || 'application/octet-stream'
            });
          } catch (fileError) {
            console.error('Error saving file:', fileError);
          }
        }
      }
    }

    // Create new submission
    const submission = new DiarySubmission({
      intern: req.user.id,
      internName: req.user.name || req.user.email,
      category,
      description,
      otherDescription: category === 'other' ? otherDescription : '',
      hoursWorked: hoursWorked || 8,
      files: processedFiles,
      supervisor: supervisorId,
      status: 'pending',
      submittedDate: targetDate
    });

    await submission.save();

    res.status(201).json({
      message: 'Diary entry submitted successfully',
      submission: {
        id: submission._id,
        category: submission.category,
        status: submission.status,
        submittedDate: submission.submittedDate
      }
    });
  } catch (error) {
    console.error('Error submitting diary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/diary/my-submissions
// @desc    Get all diary submissions for the logged-in intern
// @access  Private (Intern only)
router.get('/my-submissions', protect, async (req, res) => {
  try {
    if (req.user.role !== 'intern') {
      return res.status(403).json({ message: 'Only interns can view their submissions' });
    }

    const submissions = await DiarySubmission.find({ intern: req.user.id })
      .sort({ submittedDate: -1 });

    res.json(submissions);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/diary/today-status
// @desc    Check if intern has submitted today
// @access  Private (Intern only)
router.get('/today-status', protect, async (req, res) => {
  try {
    if (req.user.role !== 'intern') {
      return res.status(403).json({ message: 'Only interns can check status' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const submission = await DiarySubmission.findOne({
      intern: req.user.id,
      submittedDate: { $gte: today, $lt: tomorrow }
    });

    res.json({
      submitted: !!submission,
      status: submission ? submission.status : null,
      submission: submission || null
    });
  } catch (error) {
    console.error('Error checking today status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/diary/submissions
// @desc    Get all diary submissions for supervisor's interns
// @access  Private (Supervisor only)
router.get('/submissions', protect, async (req, res) => {
  try {
    if (req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Only supervisors can view submissions' });
    }

    // Find all accepted connections where this user is the supervisor
    const connections = await Connection.find({
      supervisorEmail: req.user.email,
      status: 'accepted'
    });

    const internIds = connections.map(conn => conn.intern);

    // Get all submissions from these interns
    const submissions = await DiarySubmission.find({
      intern: { $in: internIds }
    })
      .populate('intern', 'name email')
      .sort({ submittedDate: -1 });

    res.json(submissions);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/diary/pending
// @desc    Get pending diary submissions for supervisor
// @access  Private (Supervisor only)
router.get('/pending', protect, async (req, res) => {
  try {
    if (req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Only supervisors can view pending submissions' });
    }

    const connections = await Connection.find({
      supervisorEmail: req.user.email,
      status: 'accepted'
    });

    const internIds = connections.map(conn => conn.intern);

    const pendingSubmissions = await DiarySubmission.find({
      intern: { $in: internIds },
      status: 'pending'
    })
      .populate('intern', 'name email')
      .sort({ submittedDate: -1 });

    res.json(pendingSubmissions);
  } catch (error) {
    console.error('Error fetching pending submissions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/diary/:id/respond
// @desc    Approve or reject a diary submission
// @access  Private (Supervisor only)
router.put('/:id/respond', protect, async (req, res) => {
  try {
    if (req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Only supervisors can respond to submissions' });
    }

    const { status, feedback } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const submission = await DiarySubmission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Verify supervisor owns this intern
    const connection = await Connection.findOne({
      intern: submission.intern,
      supervisorEmail: req.user.email,
      status: 'accepted'
    });

    if (!connection) {
      return res.status(403).json({ message: 'Not authorized to review this submission' });
    }

    submission.status = status;
    submission.supervisorFeedback = feedback || '';
    submission.reviewedDate = new Date();
    submission.supervisor = req.user.id;

    await submission.save();

    res.json({
      message: `Submission ${status} successfully`,
      submission: {
        id: submission._id,
        status: submission.status,
        reviewedDate: submission.reviewedDate
      }
    });
  } catch (error) {
    console.error('Error responding to submission:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/diary/stats
// @desc    Get diary submission stats for supervisor dashboard
// @access  Private (Supervisor only)
router.get('/stats', protect, async (req, res) => {
  try {
    if (req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Only supervisors can view stats' });
    }

    const connections = await Connection.find({
      supervisorEmail: req.user.email,
      status: 'accepted'
    });

    const internIds = connections.map(conn => conn.intern);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalPending, reviewedToday, totalApproved, totalRejected] = await Promise.all([
      DiarySubmission.countDocuments({ intern: { $in: internIds }, status: 'pending' }),
      DiarySubmission.countDocuments({ 
        intern: { $in: internIds }, 
        status: { $in: ['approved', 'rejected'] },
        reviewedDate: { $gte: today }
      }),
      DiarySubmission.countDocuments({ intern: { $in: internIds }, status: 'approved' }),
      DiarySubmission.countDocuments({ intern: { $in: internIds }, status: 'rejected' })
    ]);

    const totalReviewed = totalApproved + totalRejected;
    const approvalRate = totalReviewed > 0 ? Math.round((totalApproved / totalReviewed) * 100) : 0;

    res.json({
      totalPending,
      reviewedToday,
      totalApproved,
      totalRejected,
      approvalRate,
      totalReviewed
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
